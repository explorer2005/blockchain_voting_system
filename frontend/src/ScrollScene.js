import { useEffect, useRef } from "react";

export default function ScrollScene() {
    const canvasRef = useRef();

    const frameCount = 60; // adjust to your total frames

    const currentFrame = (index) =>
        `/frames/ezgif-frame-${String(index).padStart(3, "0")}.png`;

    useEffect(() => {
        const canvas = canvasRef.current;
        const context = canvas.getContext("2d");

        const images = [];
        let imagesLoaded = 0;

        // preload images
        for (let i = 1; i <= frameCount; i++) {
            const img = new Image();
            img.src = currentFrame(i);

            img.onload = () => {
                imagesLoaded++;
                if (imagesLoaded === frameCount) {
                    render(0);
                }
            };

            images.push(img);
        }

        // render function
        const render = (index) => {
            const img = images[index];
            if (!img || !img.complete) return;

            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;

            context.clearRect(0, 0, canvas.width, canvas.height);

            const scale = Math.max(
                canvas.width / img.width,
                canvas.height / img.height
            );

            const x = (canvas.width - img.width * scale) / 2;
            const y = (canvas.height - img.height * scale) / 2;

            context.drawImage(
                img,
                x,
                y,
                img.width * scale,
                img.height * scale
            );
        };

        // scroll handler
        const onScroll = () => {
            const scrollTop = window.scrollY;
            const maxScroll =
                document.body.scrollHeight - window.innerHeight;

            const frameIndex = Math.min(
                frameCount - 1,
                Math.floor((scrollTop / maxScroll) * frameCount)
            );

            render(frameIndex);
        };

        window.addEventListener("scroll", onScroll);

        return () => window.removeEventListener("scroll", onScroll);
    }, []);

    return (
        <canvas
            ref={canvasRef}
            style={{
                position: "fixed",
                top: 0,
                left: 0,
                width: "100vw",
                height: "100vh",
                zIndex: -1,
            }}
        />
    );
}