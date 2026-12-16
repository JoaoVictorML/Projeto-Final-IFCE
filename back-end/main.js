const express = require('express');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const app = express();
const port = 3000;

const sequelize = require('./models/Bd.js').sequelize;
// Mantido para garantir que o model seja registrado no Sequelize antes do sync
const { User } = require('./models/User.js');

const userController = require('./controller/UserController.js');

// Ideal: mover para variável de ambiente (process.env.SECRET)
const SECRET = process.env.SECRET || 'MALHADAO';

app.use(express.json());
app.use(cors({
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization', 'ngrok-skip-browser-warning']
}));
app.use(express.urlencoded({ extended: true }));

function verificaToken(req, res, next) {
    const header = req.headers.authorization;

    if (!header) {
        return res.status(401).json({ ms: 'nao tem token' });
    }

    const parte = header.split(' ');

    if (parte.length !== 2 || parte[0] !== 'Bearer') {
        return res.status(401).json({ ms: 'formato invalido do token' });
    }

    const token = parte[1];

    try {
        const dados = jwt.verify(token, SECRET);
        req.usuario = dados;
        return next();
    } catch (e) {
        console.log(e);
        return res.status(401).json({ ms: 'Token invalido ou expirado' });
    }
}

app.get('/', verificaToken, (req, res) => {
    res.send('Hello World!');
});

app.post('/', verificaToken, (req, res) => {
    const ab = {
        msg: 'Hello World!',
        status: 404
    };
    return res.status(200).json(ab);
});

app.post('/salvar', (req, res) => {
    console.log(req.body);

    if (!req.body) {
        return res.status(400).json({ error: 'Body is required' });
    }

    const { nome, email, peso, altura } = req.body;

    const fieldsNotValid = [];
    for (const field of ['nome', 'email', 'peso', 'altura']) {
        if (!req.body[field]) {
            fieldsNotValid.push(field);
        }
    }

    if (fieldsNotValid.length > 0) {
        return res.status(400).json({ error: `Fields not valid: ${fieldsNotValid.join(', ')}` });
    }

    // O cálculo só acontece depois da validação
    const imc = Number(peso) / (Number(altura) * Number(altura));

    const ab = {
        msg: `O Imc do ${nome} (${email}) é ${imc.toFixed(2)}`,
        status: 200
    };

    return res.status(200).json(ab);
});

app.post('/api/v1/users/login', (req, res) => {
    console.log('vai logar');
    return userController.login(req, res);
});

app.post('/api/v1/users/first', (req, res) => {
    console.log('vai criar primeiro usuario');
    return userController.create(req, res);
});

app.use('/api/v1', require('./router/UserRouter.js'));
app.use('/api/v1', require('./router/ClientRouter.js'));
app.use('/api/v1', require('./router/ProdutoRouter.js'));
app.use('/api/v1', require('./router/TiposProdutosRouter.js'));
app.use('/api/v1', require('./router/ServicoRouter.js'));
app.use('/api/v1', require('./router/GarantiaRouter.js'));
app.use('/api/v1', require('./router/FornecedorRouter.js'));

app.listen(port, '0.0.0.0', async () => {
    try {
        await sequelize.authenticate();
        await sequelize.sync({ alter: true });
        console.log('sincronizou');
    } catch (e) {
        console.log('erro ao conectar', e);
    }
    console.log(`Server is running on port ${port}`);
});