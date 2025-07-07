import React, { useState } from 'react';
import Content from "../components/Content";
import Box from "../components/Box";
import PopUp from "../components/PopUp_View";

function Config() {   
    const [isOpen, setIsOpen] = useState(true); 

    const fecharPopup = () => {
        setIsOpen(false);
    };

    return (
        <Content>
            <PopUp isOpen={isOpen} onClose={fecharPopup} />
            {isOpen === false ? (
                <div className="bg-gray-900 text-gray-300 flex flex-col">
                    <Box title="Configurações do sistema">
                        <p>Teste</p>
                    </Box>
                </div>
            ) : null}

        </Content>
    );
}

export default Config;