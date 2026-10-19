// import { useEffect, useRef, useState } from "react";

// interface LoadingScreenProps {
//     videoSrc?: string;
//     onFinish?: () => void;
//     closeOnVideoEnd?: boolean;
//     label?: string;
// }

// export default function LoadingScreen({
//     onFinish,
//     closeOnVideoEnd = true,
//     label = "",
// }: LoadingScreenProps) {
//     const videoRef = useRef<HTMLVideoElement>(null);
//     const [isFading, setIsFading] = useState(false);

//     useEffect(() => {
//         // Tente de lancer la lecture (nécessite muted pour l'autoplay sur la plupart des navigateurs)
//         videoRef.current?.play().catch(() => {
//             // autoplay bloqué : on ignore silencieusement
//         });
//     }, []);

//     const handleVideoEnd = () => {
//         if (!closeOnVideoEnd) return;
//         setIsFading(true);
//         // laisse le temps au fade-out avant de démonter
//         window.setTimeout(() => {
//             onFinish?.();
//         }, 400);
//     };

//   return (
//     <div role="status" aria-live="polite" aria-busy="true" style={{
//         position: "relative",
//         width: "100%",
//         height: "75vh",
//         // position: "fixed",
//         // inset: 0,
//         display: "flex",
//         flexDirection: "column",
//         alignItems: "center",
//         justifyContent: "center",
//         gap: "1.5rem",
//         background: "#ffffff",
//         // zIndex: 9999,
//         opacity: isFading ? 0 : 1,
//         transition: "opacity 0.4s ease",
//         pointerEvents: isFading ? "none" : "auto",
//     }}>
//         <video
//             ref={videoRef}
//             // src={videoSrc}
//             src={`/img/loading/loading.mp4`}
//             autoPlay
//             muted
//             playsInline
//             loop={!closeOnVideoEnd}
//             onEnded={handleVideoEnd}
//             style={{
//             width: "min(200px, 60vw)",
//             aspectRatio: "1 / 1",
//             objectFit: "cover",
//             borderRadius: "50%",
//             boxShadow: "0 0 40px rgba(255,255,255,0.08)",
//             }}
//         />
//       <span style={{
//           color: "rgba(0, 0, 0, 0.7)",
//           fontFamily:"-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
//           fontSize: "0.9rem",
//           letterSpacing: "0.02em",
//         }}>
//             {label}
//         </span>
//     </div>
//   );
// }

export default function LoadingScreen({text= "Loading...", color = "primary"}) {
    return(
        <div className={`spinner-border text-${color} text-center`} role="status">
            <span className="visually-hidden">{text}</span>
        </div>
    )
}