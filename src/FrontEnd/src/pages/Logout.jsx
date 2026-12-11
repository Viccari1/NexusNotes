const Logout = () => {
    const logout = () => {
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        localStorage.removeItem('mustChangePassword');
        setTimeout(() => {
            window.location.pathname = '/';
        }
        , 5000);
    }
    return (
        <div className="w-3/4 h-3 mt-9 flex justify-center items-center m-auto p-8 bg-gray-800 rounded-lg shadow-lg">
            <p>Saindo... Aguarde...</p>
            {logout()}
        </div>
    );
};

export default Logout;