// The public address, mywear.pages.dev. Pages serves the files itself, free and without a daily limit. Only the paths in _routes.json come here and go on to the Worker "wear", which has the API and the database.
export default { fetch: (request, env) => env.APP.fetch(request) };
