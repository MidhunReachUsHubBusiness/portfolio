export function MainBtn({ className, text, ...props }) {
    return (
        <button
            {...props}
            className={`px-3 py-2 rounded-xl bg-linear-to-r from-gray-500 to-gray-100 text-violet-700 font-bold 
                hover:scale-103 transition-transform duration-300 ${className}`}>
            {text}
        </button>
    )
}

export function Btn({ className, text, ...props }) {
    return (
        <button
            {...props}
            className={`px-3 py-2 rounded-xl ${className}`}
        >
            {text}
        </button>
    )
}