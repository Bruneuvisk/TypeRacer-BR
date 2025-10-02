// Protege rotas que exigem login
export function requireAuth(req, res, next) {
    if (req.session.user) return next();
    req.session.flash = { type: 'warning', message: 'Faça login para continuar.' };
    res.redirect('/login');
}


export function injectUser(req, res, next) {
    res.locals.user = req.session.user || null;
    next();
}


export function flashMessages(req, res, next) {
    res.locals.flash = req.session.flash;
    delete req.session.flash;
    next();
}