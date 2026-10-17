import { useEffect, useState } from "react";

interface ToastProps {
  type: "success" | "danger" | "primary";
  message: string;
  onClose: () => void;
  duration?: number;
}

// function formatElapsed(seconds: number): string {
//     if (seconds < 60) return `${seconds} second${seconds > 1 ? "s" : ""} ago`;
    
//     const minutes = Math.floor(seconds / 60);
//     return `${minutes} min${minutes > 1 ? "s" : ""} ago`;
// }

// like in the CSS
const EXIT_ANIMATION_DURATION = 300;

export default function Toast({type, message, onClose, duration = 10000 }: ToastProps) {
    // const [createdAt] = useState(() => Date.now());
    // const [elapsedLabel, setElapsedLabel] = useState("Now");
    const [isExiting, setIsExiting] = useState(false);

    const handleClose = () => {
        setIsExiting(true);
        setTimeout(onClose, EXIT_ANIMATION_DURATION);
    };

    // close automatically the toast
    useEffect(() => {
        const timer = setTimeout(handleClose, duration);
        return () => clearTimeout(timer);
    }, [duration]);
    
    // update the "X min ago"
    // useEffect(() => {
    //     const interval = setInterval(() => {
    //         const seconds = Math.floor((Date.now() - createdAt) / 1000);
    //         setElapsedLabel(formatElapsed(seconds));
    //     }, 1000);
    //     return () => clearInterval(interval);
    // }, [createdAt]);

    return (
        <div
            className={`bs-toast toast fade show bg-${type} toast-bottom-center ${isExiting ? "toast-slide-out" : "toast-slide-in"}`}
            role="alert" aria-live="assertive" aria-atomic="true"
        >
            <div className="toast-header">
                <i className="bx bx-bell me-2"></i>
                <div className="me-auto fw-semibold">System</div>
                {/* <small>{elapsedLabel}</small> */}
                <small>Now</small>
                <button type="button" className="btn-close" data-bs-dismiss="toast" aria-label="Close" onClick={handleClose}></button>
            </div>
            <div className="toast-body">
                {message}
            </div>
        </div>
    )
}
