export {};

self.onmessage = async (event: MessageEvent<ImageData>) => {
    const imageData = event.data;
    const data = imageData.data;

    for (let i = 0; i < data.length; i += 4) {
        data[i] = 255 - data[i];       // R
        data[i + 1] = 255 - data[i + 1]; // G
        data[i + 2] = 255 - data[i + 2]; // B
    }

    self.postMessage(imageData);
}