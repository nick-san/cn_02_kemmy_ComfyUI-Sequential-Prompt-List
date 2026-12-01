from pathlib import Path

from aiohttp import web
from server import PromptServer

from .nodes import expand_dynamic_tail_items
from .storage import atomic_write_json, read_json, safe_name


_REGISTERED = False


def _data_root():
    try:
        import folder_paths

        root = Path(folder_paths.get_user_directory())
    except (ImportError, AttributeError):
        root = Path(__file__).resolve().parent / "_data"
    result = root / "ordered_prompt_tools"
    (result / "lists").mkdir(parents=True, exist_ok=True)
    return result


def register_routes():
    global _REGISTERED
    if _REGISTERED:
        return
    _REGISTERED = True
    routes = PromptServer.instance.routes

    @routes.get("/kemmy-sequential-prompt-list/lists")
    async def list_lists(_request):
        root = _data_root() / "lists"
        files = sorted(
            (path.name for path in root.glob("*.json") if path.is_file()),
            key=str.casefold,
        )
        return web.json_response({"files": files, "directory": str(root)})

    @routes.get("/kemmy-sequential-prompt-list/lists/{name}")
    async def get_list(request):
        try:
            name = safe_name(request.match_info["name"])
        except ValueError as error:
            raise web.HTTPBadRequest(text=str(error)) from error
        path = _data_root() / "lists" / name
        if not path.is_file():
            raise web.HTTPNotFound(text="list file not found")
        payload = read_json(path, {"version": 1, "records": []})
        if not isinstance(payload, dict):
            raise web.HTTPBadRequest(text="list file must contain a JSON object")
        payload["file_name"] = name
        return web.json_response(payload)

    @routes.post("/kemmy-sequential-prompt-list/lists/{name}")
    async def save_list(request):
        try:
            name = safe_name(request.match_info["name"])
        except ValueError as error:
            raise web.HTTPBadRequest(text=str(error)) from error
        data = await request.json()
        records = data.get("records", []) if isinstance(data, dict) else []
        if not isinstance(records, list):
            raise web.HTTPBadRequest(text="records must be an array")
        payload = {"version": 1, "records": records}
        atomic_write_json(_data_root() / "lists" / name, payload)
        return web.json_response({**payload, "file_name": name})

    @routes.post("/kemmy-sequential-prompt-list/expand-dynamic-tail")
    async def expand_dynamic_tail(request):
        try:
            data = await request.json()
        except Exception as error:
            raise web.HTTPBadRequest(text="request body must be valid JSON") from error
        if not isinstance(data, dict):
            raise web.HTTPBadRequest(text="request body must be a JSON object")
        try:
            items = expand_dynamic_tail_items(
                records_json=data.get("records_json", "{}"),
                dynamic_prompt_template=data.get("dynamic_prompt_template", ""),
                dynamic_count=data.get("dynamic_count", 0),
                dynamic_seed=data.get("dynamic_seed", 0),
                seed_mode=data.get("seed_mode", "increment"),
                avoid_duplicates=bool(data.get("avoid_duplicates", True)),
                run_mode=data.get("run_mode", "scenario then dynamic"),
            )
        except (RuntimeError, TypeError, ValueError) as error:
            raise web.HTTPBadRequest(text=str(error)) from error
        return web.json_response({"items": items})
