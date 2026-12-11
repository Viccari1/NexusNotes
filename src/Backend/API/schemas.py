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

class FormKanbanColunaSchemaIn(Schema):
    title: str|None
    description: str|None = None
    id: int|None = None
    bg_color: str|None = None
    text_color: str|None = None
    card_color: str|None = None
    text_card_color: str|None = None

class FormKanbanCartaoSchemaIn(Schema):
    title: str|None
    description: str|None
    id: int|None = None
    priority: int|None = None
    column_id: int|None = None

class MoveKanbanCartaoSchemaIn(Schema):
    card_id: int
    column_id: int
    new_position: int

class MoveKanbanColunaSchemaIn(Schema):
    column_id: int
    new_position: int


class AdminCreateUserSchemaIn(Schema):
    username: str
    email: str | None = ""
    password: str
    groups: list[str] = []


class AdminResetPasswordSchemaIn(Schema):
    password: str | None = None


class AdminUpdateUserSchemaIn(Schema):
    email: str | None = None
    groups: list[str] | None = None
    is_superuser: bool | None = None


class ChangePasswordSchemaIn(Schema):
    current_password: str
    new_password: str