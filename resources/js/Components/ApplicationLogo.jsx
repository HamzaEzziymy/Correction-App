export default function ApplicationLogo({
    className = '',
    showName = false,
    ...props
}) {
    return (
        <div
            {...props}
            className={`inline-flex items-center gap-3 ${className}`}
        >
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white p-2 shadow-lg shadow-teal-950/15">
                <img
                    src="/icon.png"
                    alt=""
                    className="h-full w-full object-contain"
                />
            </span>
            {showName && (
                <span className="flex flex-col leading-tight">
                    <span className="text-base font-bold tracking-tight">
                        Correction
                    </span>
                    <span className="text-xs font-medium opacity-75">
                        des examens
                    </span>
                </span>
            )}
        </div>
    );
}
