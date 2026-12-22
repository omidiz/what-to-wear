// The public address, mywear.pages.dev. It hands every request to the Worker "wear", which has the app, the API and the database.
export default { fetch: (request, env) => env.APP.fetch(request) };
