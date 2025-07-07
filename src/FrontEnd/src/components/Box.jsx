function Box({ children, ...props }) {
    return (
        <div className={"border border-gray-300 rounded-lg mb-6" + (props.className ? " " + props.className : "")}>
            <div className="text-center pt-4">
                <h1 className="mb-4">{props.title}</h1>
                <hr />
            </div>
            <main className="flex-grow container mx-auto p-6">
                {children}
            </main>
        </div>
    );
}
export default Box;