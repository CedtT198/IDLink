import React, { useState } from "react";

interface PasswordInputProps {
    id?: string;
    name?: string;
    enableConstraint?: boolean;
    value: string;
    onChange: (value: string) => void;
    placeholder?: string;
    label?: string;
}

interface PasswordCondition {
    label: string;
    isValid: boolean;
}

const getPasswordConditions = ( password: string ): PasswordCondition[] => [
    // { label: "not exceed 50 characters.", isValid: password.length < 50, },
    { label: "be at least 8 characters.", isValid: password.length > 8, },
    { label: "not contain spaces.", isValid: !/\s/.test(password), },
    { label: "contain at least number.", isValid: /[0-9]/.test(password), },
    { label: "contain at least lowercase letter.", isValid: /[a-z]/.test(password), },
    { label: "contain at least uppercase letter.", isValid: /[A-Z]/.test(password), },
    { label: "contain at least special character: !?$%-_", isValid: /[!_\-$%?]/.test(password), },
];

// const getPasswordError = (password: string): string => {
//     if (!password) {
//         return "Password must be filled.";
//     }

//     const minLength = 8;
//     if (password.length < minLength) {
//         return `Password must be at least ${minLength} characters.`;
//     }
    
//     const maxLength = 50;
//     if (password.length > maxLength) {
//         return `Password must be not exceed ${maxLength} characters.`;
//     }
    
//     if (/\s/.test(password)) {
//         return "Password must not contain spaces.";
//     }

//     if (!/[0-9]/.test(password)) {
//         return "Password must contain at least one number.";
//     }

//     if (!/[a-z]/.test(password)) {
//         return "Password must contain at least one lowercase letter.";
//     }

//     if (!/[A-Z]/.test(password)) {
//         return "Password must contain at least one uppercase letter.";
//     }

//     if (!/[!_\-$%?]/.test(password)) {
//         return "Password must contain at least one special character (! ? $ % - _).";
//     }

//     return "";
// };

export default function PasswordInput({
    id = "password",
    name = "password",
    value,
    onChange,
    enableConstraint=false,
    placeholder = "••••••••••••",
    label = "Password",
}: PasswordInputProps) {
    const [showPassword, setShowPassword] = useState(false);
    const [hasInteracted, setHasInteracted] = useState(false);

    const passwordConditions = getPasswordConditions(value);
    const hasErrors = hasInteracted  && enableConstraint && passwordConditions.some((condition) => !condition.isValid);
    
    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const newValue = e.target.value;
        if (!hasInteracted) setHasInteracted(true);
        onChange(newValue);
    };

    const togglePasswordVisibility = () => {
        setShowPassword((prev) => !prev);
    };

    return (
        <div className="mb-3 form-password-toggle">
            <label className="form-label" htmlFor={id}>
                {label}
            </label>

            <div className="input-group input-group-merge">
                <input
                    type={showPassword ? "text" : "password"}
                    id={id}
                    name={name}
                    className={`form-control ${hasErrors ? "is-invalid" : ""}`}
                    value={value}
                    onChange={handleChange}
                    placeholder={placeholder}
                    aria-describedby={`${id}-conditions`}
                />

                <span className="input-group-text cursor-pointer" onClick={togglePasswordVisibility}>
                    <i className={showPassword ? "bx bx-show" : "bx bx-hide" }></i>
                </span>
            </div>

        {enableConstraint && hasErrors && 
            <div id={`${id}-conditions`} className="mt-2 py-2 fs-6 alert-danger rounded">
                <p className="px-3 mt-2 mb-0">The password must:</p> 
                <ul>
                    {passwordConditions.map((condition) => (
                        // <li key={condition.label} className={`${ condition.isValid ? "text-success" : "text-danger" } list-unstyled`}>
                        //     <span className="fw-bold">{ condition.isValid ? "✓" : "✕" }</span> {condition.label}
                        // </li>
                        !condition.isValid  && <li key={condition.label} className={`text-danger list-unstyled`}>
                            <span className="fw-bold">✕</span> {condition.label}
                        </li>
                    ))}
                </ul>
            </div>
        }
        </div>
    );
}