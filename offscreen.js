
chrome.runtime.onMessage.addListener(async (message) => {
  if (message.target === 'offscreen') {
    switch (message.type) {
      case 'start-recording':
        startRecording(message.data);
        break;
      case 'stop-recording':
        stopRecording();
        break;
      default:
        throw new Error('Unrecognized message:', message.type);
    }
  }
});

let recorder;
let data = [];

async function startRecording(streamId) {
  if (recorder?.state === 'recording') {
    throw new Error('Called startRecording while recording is in progress.');
  }

  // Request audio-only from the captured tab. Removing the video constraint
  // ensures we only record the tab's audio.
  const media = await navigator.mediaDevices.getUserMedia({
    audio: {
      mandatory: {
        chromeMediaSource: 'tab',
        chromeMediaSourceId: streamId
      }
    }
  });

  // Clear any previous recording data and continue to play the captured audio to the user.
  data = [];
  const output = new AudioContext();
  const source = output.createMediaStreamSource(media);
  source.connect(output.destination);

  // Start recording audio only. Choose a supported mime type when possible.
  let mimeType = '';
  if (MediaRecorder.isTypeSupported('audio/webm;codecs=opus')) {
    mimeType = 'audio/webm;codecs=opus';
  } else if (MediaRecorder.isTypeSupported('audio/webm')) {
    mimeType = 'audio/webm';
  }

  recorder = mimeType ? new MediaRecorder(media, { mimeType }) : new MediaRecorder(media);
  recorder.ondataavailable = (event) => {
    if (event.data && event.data.size > 0) data.push(event.data);
  };
  recorder.onstop = () => {
    const blobType = mimeType || 'audio/webm';
    const blob = new Blob(data, { type: blobType });
    window.open(URL.createObjectURL(blob), '_blank');

    // Clear state ready for next recording
    recorder = undefined;
    data = [];
  };
  recorder.start();

  // Record the current state in the URL. This provides a very low-bandwidth
  // way of communicating with the service worker (the service worker can check
  // the URL of the document and see the current recording state). We can't
  // store that directly in the service worker as it may be terminated while
  // recording is in progress. We could write it to storage but that slightly
  // increases the risk of things getting out of sync.
  window.location.hash = 'recording';
}

async function stopRecording() {
  if (!recorder) return;

  if (recorder.state === 'recording') {
    recorder.stop();
  }

  // Stopping the tracks makes sure the recording icon in the tab is removed.
  try {
    recorder.stream.getTracks().forEach((t) => t.stop());
  } catch (e) {
    // Ignore if stream is already stopped or unavailable.
  }

  // Update current state in URL
  window.location.hash = '';
}