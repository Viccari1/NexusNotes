from ninja import Schema 

class UserSchemaIn(Schema):
    username: str| None = None
    password: str| None = None
    refresh: str|None = None

class FormUserSchemaOut(Schema):
    message: str
    error: bool
    error_code: int|None

    user_id: int|None
    username: str
    isSuperUser: bool
    token: str|None
    refresh: str|None

class FormAnotationSchemaIn(Schema):
    title: str|None
    text: str|None
    id: int|None = None

class FormTaskSchemaIn(Schema):
    title: str|None = None
    description: str|None = None
    checked: bool|None = None
    taskId: int|None = None
    groupId: int|None = None

class FormProtocoloSchemaIn(Schema):
    title: str|None
    description: str|None
    to_do: str|None
    id: int|None = None

class FormProblemaSchemaIn(Schema):
    title: str|None
    description: str|None
    image: bytes|None = None
    id: int|None = None

class DiarioPaginaSchema(Schema):
    title: str|None = None
    text: str|None = None
    page: int|None = None
    id: int|None = None

class FormDiarioPaginaSchemaIn(Schema):
    pages: list[DiarioPaginaSchema]