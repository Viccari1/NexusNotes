function Content({ children, className = '', ...props }) {
    return (
        <div
            className="flex-grow overflow-y-auto w-full"
            style={{
                minHeight: 'calc(100vh - 92px - 92px)',
                height: 'calc(100vh - 92px - 92px)',
                boxSizing: 'border-box',
                display: 'flex',
                flexDirection: 'column',
            }}
        >
            <div className="h-full bg-gray-800 text-gray-300 p-2 border-2 border-gray-700 shadow-lg flex-1 flex flex-col items-center justify-center">
                <div className={`w-full h-full flex flex-col ${className}`} {...props}>
                    {children}
                </div>
            </div>
        </div>
    );
}
export default Content;