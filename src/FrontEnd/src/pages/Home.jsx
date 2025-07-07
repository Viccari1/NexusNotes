import React, { useState, useEffect } from 'react';
import Content from "../components/Content";
import { AuthContext } from '../context/AuthContext';
import { useContext } from 'react';

function Home() {   
    const { decodedToken } = useContext(AuthContext);
    const [verificado, setVerificado] = useState(false)

    useEffect(() => {
        const token = localStorage.getItem('accessToken')
        if (token) {
            setVerificado(true)
        } else {
            window.location = "/login"
        }
    }
    , []);

    return (
        <Content>
            {verificado ? 
            (
                <div>
                    <div>
                        teste
                    </div>
                    <div>
                        teste
                    </div>
                    
                </div>
            ): null}
        </Content>
    );
}

export default Home;