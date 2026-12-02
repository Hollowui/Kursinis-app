export function requireAdmin(request, response, next) {
    if (!request.user || request.user.role !== 'admin') {
        return response.status(403).json({
            error: 'Šiam veiksmui reikalinga administratoriaus rolė',
        })
    }

    next()
}

export function requireFinancialEditor(request, response, next) {
    const allowedRoles = ['admin', 'member']

    if (!request.user || !allowedRoles.includes(request.user.role)) {
        return response.status(403).json({
            error: 'Šiam veiksmui reikalinga administratoriaus arba nario rolė',
        })
    }

    next()
}
