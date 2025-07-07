from ninja import Schema 

class UserSchemaIn(Schema):
    username: str
    password: str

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