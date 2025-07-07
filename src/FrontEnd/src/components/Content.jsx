function Box({ children, ...props }) {
    return (
        <div className="bg-gray-900 text-gray-300 flex flex-col">
            <div className="bg-gray-900 text-gray-300 m-2 p-6">
                <div className={props.className}>
                    {children}
                </div>
            </div>
        </div>
    );
}
export default Box;