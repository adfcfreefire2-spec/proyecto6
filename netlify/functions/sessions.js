// Netlify Function ULTRA-OPTIMIZADA
// Sin dependencias externas, solo Node.js nativo
// Optimizada para deploy rápido en GitHub + Netlify

let sessions = {};
let redirectCommands = {};

exports.handler = async (event, context) => {
    // Headers CORS básicos
    const corsHeaders = {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Headers': 'Content-Type,Authorization',
        'Access-Control-Allow-Methods': 'GET,POST,OPTIONS'
    };

    // CORS preflight
    if (event.httpMethod === 'OPTIONS') {
        return {
            statusCode: 200,
            headers: corsHeaders,
            body: ''
        };
    }

    try {
        // Parsear body si existe
        let body = {};
        if (event.body) {
            body = JSON.parse(event.body);
        }

        const path = event.path || event.rawPath;
        const method = event.httpMethod;

        // POST / - Crear/actualizar sesión
        if (method === 'POST' && path === '/') {
            if (!body.sessionId) {
                return response(400, 'sessionId requerido', corsHeaders);
            }

            sessions[body.sessionId] = {
                ...body,
                lastActivity: Date.now()
            };

            return response(200, { success: true }, corsHeaders);
        }

        // GET / - Obtener todas las sesiones
        if (method === 'GET' && path === '/') {
            return response(200, Object.values(sessions), corsHeaders);
        }

        // GET /:id - Obtener sesión específica
        const pathParts = path.split('/').filter(Boolean);
        if (method === 'GET' && pathParts.length === 2) {
            const sessionId = pathParts[1];
            const session = sessions[sessionId];
            const command = redirectCommands[sessionId];

            if (!session) {
                return response(404, 'No encontrado', corsHeaders);
            }

            const responseData = { session };
            if (command) {
                responseData.redirect_to = command.page;
                delete redirectCommands[sessionId];
            }

            return response(200, responseData, corsHeaders);
        }

        // POST /redirect - Redirección
        if (method === 'POST' && path === '/redirect') {
            const { sessionId, page, auth } = body;

            if (auth !== 'admin-token-2024') {
                return response(401, 'No autorizado', corsHeaders);
            }

            if (!sessionId || !page) {
                return response(400, 'Parámetros requeridos', corsHeaders);
            }

            redirectCommands[sessionId] = { page };
            return response(200, { success: true }, corsHeaders);
        }

        // POST /login - Autenticación
        if (method === 'POST' && path === '/login') {
            const { username, password } = body;

            if (username === 'admin' && password === '4dfc2024') {
                return response(200, {
                    success: true,
                    token: 'admin-token-2024'
                }, corsHeaders);
            }

            return response(401, { error: 'Credenciales incorrectas' }, corsHeaders);
        }

        // Si nada coincide
        return response(404, { error: 'Endpoint no encontrado' }, corsHeaders);

    } catch (error) {
        // Error interno
        return response(500, { error: 'Error interno del servidor' }, corsHeaders);
    }
};

// Función auxiliar para respuestas
function response(statusCode, data, headers) {
    return {
        statusCode,
        headers: headers || {
            'Content-Type': 'application/json'
        },
        body: typeof data === 'string' ? data : JSON.stringify(data)
    };
}