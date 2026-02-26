import { useState, useRef } from "react";

function App() {
  const [imageData, setImageData] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const workerRef = useRef<Worker | null>(null);

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => setImageData(reader.result as string);
    reader.readAsDataURL(file);
  };

  const invertImage = () => {
    if (!canvasRef.current || !imageData) return;
    setLoading(true);

    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const img = new Image();
    img.src = imageData;
    img.onload = () => {
      canvas.width = img.width;
      canvas.height = img.height;
      ctx.drawImage(img, 0, 0);

      const imageDataObj = ctx.getImageData(0, 0, img.width, img.height);
      
      workerRef.current = new Worker(
        new URL("./workers/invertWorker.ts", import.meta.url),
        {type: "module"}
      );

      workerRef.current.onmessage = (event: MessageEvent<ImageData>) => {
        ctx.putImageData(event.data, 0, 0);
        setLoading(false);
        workerRef.current?.terminate();
      };

      workerRef.current.postMessage(imageDataObj);
    };
  };

  return (
    <div style={{ padding: 20 }}>
      <h1>Image Inversion (Web Worker)</h1>

      <input type="file" onChange={handleFile} />

      {imageData && (
        <>
          <canvas ref={canvasRef} style={{ marginTop: 20 }} />
          <br />
          <button onClick={invertImage}>Invert Colors</button>
        </>
      )}

      {loading && <p>Processing image …</p>}
    </div>
  );
}

export default App;