export function requireAdmin(request, response, next) {
    if (!request.user || request.user.role !== 'admin') {
        return response.status(403).json({
            error: 'Šiam veiksmui reikalinga administratoriaus rolė',
        })
    }

    next()
}
