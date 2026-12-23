// DOM Elements
const localVideo = document.getElementById("localVideo");
const remoteVideo = document.getElementById("remoteVideo");
const startBtn = document.getElementById("startBtn");
const callBtn = document.getElementById("callBtn");
const hangupBtn = document.getElementById("hangupBtn");
const acceptBtn = document.getElementById("acceptBtn");
const rejectBtn = document.getElementById("rejectBtn");
const incomingCallDiv = document.getElementById("incomingCall");

// WebRTC Variables
let localStream;
let pc;
let currentOffer = null;
const socket = io();

// ICE servers configuration will be fetched from the server
let iceServers;

// Fetch ICE servers from the server
(async () => {
  try {
    const response = await fetch("/ice-servers");
    const config = await response.json();
    iceServers = config.iceServers;
  } catch (err) {
    console.error("Error fetching ICE servers:", err);
  }
})();

// Set up signaling listeners IMMEDIATELY
socket.on("offer", handleIncomingOffer);
socket.on("answer", handleAnswer);
socket.on("candidate", handleCandidate);

// 1. Start Camera
startBtn.onclick = async () => {
  try {
    // ...request access to the user's camera and microphone.
    localStream = await navigator.mediaDevices.getUserMedia({
      video: { width: 1280, height: 720 },
      audio: true,
    });
    // Display the local video feed in the "localVideo" element.
    localVideo.srcObject = localStream;
    callBtn.disabled = false;
    startBtn.disabled = true;
  } catch (err) {
    console.error("Camera error:", err);
    alert("Could not access camera/microphone. Please check permissions.");
  }
};

// 2. Start Call (Caller)
callBtn.onclick = () => {
  // 1. Create the main RTCPeerConnection object, passing the ICE server config.
  pc = new RTCPeerConnection({ iceServers });
  hangupBtn.disabled = false;
  callBtn.disabled = true;

  // 2. Add the local camera and microphone tracks to the connection.
  // These tracks will be sent to the other peer.
  localStream.getTracks().forEach((track) => {
    pc.addTrack(track, localStream);
  });

  // 3. Set up a listener for when the other peer's media stream arrives.
  pc.ontrack = (event) => {
    remoteVideo.srcObject = event.streams[0];
  };

  // Handle connection state changes
  pc.onconnectionstatechange = (event) => {
    if (
      pc.connectionState === "disconnected" ||
      pc.connectionState === "closed" ||
      pc.connectionState === "failed"
    ) {
      remoteVideo.srcObject = null;
    }
  };

  // 4. Set up a listener for when the ICE framework finds a network candidate.
  pc.onicecandidate = ({ candidate }) => {
    // If a candidate is found, send it to the other peer via the signaling server.
    if (candidate) {
      console.log(candidate);
      socket.emit("candidate", candidate);
    }
  };

  // 5. Create the SDP "offer". This describes our media capabilities.
  pc.createOffer()
    // 6. Set this offer as our "local description".
    .then((offer) => pc.setLocalDescription(offer))
    .then(() => {
      // 7. Send the offer to the other peer via the signaling server.
      socket.emit("offer", pc.localDescription);
    })
    .catch((err) => console.error("Offer error:", err));
};

// 3. Handle incoming offer (Callee)
function handleIncomingOffer(offer) {
  currentOffer = offer;
  incomingCallDiv.classList.remove("hidden");
}

// 4. Accept incoming call (Callee)
acceptBtn.onclick = async () => {
  if (!currentOffer) return;

  // Hide incoming call UI
  incomingCallDiv.classList.add("hidden");

  // Start camera if not already started
  if (!localStream) {
    try {
      localStream = await navigator.mediaDevices.getUserMedia({
        video: { width: 1280, height: 720 },
        audio: true,
      });
      localVideo.srcObject = localStream;
      startBtn.disabled = true;
    } catch (err) {
      console.error("Camera error:", err);
      alert("Could not start camera for the call");
      return;
    }
  }

  // Create peer connection
  pc = new RTCPeerConnection({ iceServers });
  hangupBtn.disabled = false;

  // Add local media
  localStream.getTracks().forEach((track) => {
    pc.addTrack(track, localStream);
  });

  // Setup handlers
  pc.ontrack = (event) => {
    remoteVideo.srcObject = event.streams[0];
  };

  pc.onconnectionstatechange = (event) => {
    if (
      pc.connectionState === "disconnected" ||
      pc.connectionState === "closed" ||
      pc.connectionState === "failed"
    ) {
      remoteVideo.srcObject = null;
    }
  };

  pc.onicecandidate = ({ candidate }) => {
    candidate && socket.emit("candidate", candidate);
  };

  // Process the offer
  try {
    await pc.setRemoteDescription(currentOffer);
    const answer = await pc.createAnswer();
    await pc.setLocalDescription(answer);
    socket.emit("answer", answer);
  } catch (err) {
    console.error("Answer error:", err);
  }

  currentOffer = null;
};

// 5. Reject incoming call
rejectBtn.onclick = () => {
  currentOffer = null;
  incomingCallDiv.classList.add("hidden");
};

// 6. Handle answer (Caller)
function handleAnswer(answer) {
  if (pc) {
    pc.setRemoteDescription(answer);
  }
}

// 7. Handle ICE candidates
function handleCandidate(candidate) {
  if (pc) {
    pc.addIceCandidate(new RTCIceCandidate(candidate));
  }
}

// 8. End Call
hangupBtn.onclick = () => {
  // Close peer connection
  if (pc) {
    pc.close();
    pc = null;
  }

  // Stop remote video
  remoteVideo.srcObject = null;

  // Stop local tracks and reset camera
  if (localStream) {
    localStream.getTracks().forEach((track) => {
      track.stop(); // This releases the camera/mic
    });
    localStream = null;
    localVideo.srcObject = null; // Clear local video
  }

  // Reset UI state
  hangupBtn.disabled = true;
  callBtn.disabled = true;
  startBtn.disabled = false; // Allow restarting camera

  // Reset call UI
  incomingCallDiv.classList.add("hidden");
  currentOffer = null;
};

// Cleanup on page close
window.onbeforeunload = () => {
  socket.disconnect();
  if (pc) pc.close();
};