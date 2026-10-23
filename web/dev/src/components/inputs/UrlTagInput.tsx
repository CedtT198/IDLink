import { useState, type KeyboardEvent, type ChangeEvent } from "react";

interface UrlTagInputProps {
    value: string[];
    onChange: (urls: string[]) => void;
    onBlur?: () => void;
    id?: string;
    placeholder?: string;
    disable?: boolean;
}

export function UrlTagInput({ value, onChange, onBlur, id, placeholder, disable }: UrlTagInputProps) {
    const [inputValue, setInputValue] = useState("");

    const addUrl = (raw: string) => {
        const trimmed = raw.trim();
        if (!trimmed || value.includes(trimmed)) return;
        onChange([...value, trimmed]);
    };

    const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
        const text = e.target.value;

        if (text.includes(", ") || text.endsWith(",")) {
            const parts = text.split(/,\s*/);
            const last = parts.pop() ?? "";
            parts.forEach(addUrl);
            setInputValue(last);
        } else {
            setInputValue(text);
        }
    };

    const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
        if (e.key === "Enter") {
            e.preventDefault();
            addUrl(inputValue);
            setInputValue("");
        } else if (e.key === "Backspace" && inputValue === "" && value.length > 0) {
            onChange(value.slice(0, -1));
        }
    };

    const removeUrl = (index: number) => {
        onChange(value.filter((_, i) => i !== index));
    };

    return (
        <div className="url-tag-input form-control d-flex flex-wrap align-items-center gap-1">
            {value.map((url, index) => (
                <span key={index} className="badge bg-light text-dark border d-flex align-items-center gap-1">
                    {url}
                    <button type="button" className="btn-close btn-close-sm" style={{ fontSize: "0.6rem" }} onClick={() => removeUrl(index)} aria-label={`Delete ${url}`}/>
                </span>
            ))}
            <input
                id={id}
                type="text"
                value={inputValue}
                onChange={handleChange}
                onKeyDown={handleKeyDown}
                onBlur={onBlur}
                placeholder={value.length === 0 ? placeholder : ""}
                className="border-0 flex-grow-1"
                style={{ outline: "none", minWidth: "120px" }}
                disabled={disable}
            />
        </div>
    );
}