const { Op } = require('sequelize');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const UserModule = require('../models/User');
const User = UserModule.User || UserModule;

const SECRET = process.env.SECRET || 'MALHADAO';

function getPagination(req) {
    let page = 1;
    let limit = 5;

    if (req.query.page) {
        page = Math.max(parseInt(req.query.page) || 1, 1);
    }
    if (req.query.limit) {
        limit = Math.max(parseInt(req.query.limit) || 5, 1);
    }

    return { page, limit, offset: (page - 1) * limit };
}

function erroBanco(res, e) {
    console.log(e);
    return res.status(500).json({ msg: 'Erro no banco de dados' });
}

function camposInvalidos(body, campos) {
    return campos.filter((campo) => !body[campo]);
}

function semSenha(user) {
    const dados = user.toJSON ? user.toJSON() : { ...user };
    delete dados.password;
    return dados;
}

exports.findByName = async (req, res) => {
    const { page, limit, offset } = getPagination(req);

    const nome = req.query.nome || (req.body && req.body.params && req.body.params.nome) || '';

    try {
        const { count, rows } = await User.findAndCountAll({
            limit,
            offset,
            where: { nome: { [Op.like]: `%${nome}%` } }
        });

        return res.status(200).json({
            users: rows.map(semSenha),
            pagination: { page, limit, total: count, totalPages: Math.ceil(count / limit) }
        });
    } catch (e) {
        return erroBanco(res, e);
    }
};

exports.findAll = async (req, res) => {
    const { page, limit, offset } = getPagination(req);

    try {
        const { count, rows } = await User.findAndCountAll({ limit, offset });

        return res.status(200).json({
            users: rows.map(semSenha),
            pagination: { page, limit, total: count, totalPages: Math.ceil(count / limit) }
        });
    } catch (e) {
        return erroBanco(res, e);
    }
};

exports.findById = async (req, res) => {
    const { id } = req.params;

    try {
        const user = await User.findByPk(id);

        if (!user) {
            return res.status(404).json({ msg: 'Usuario não encontrado' });
        }
        return res.status(200).json(semSenha(user));
    } catch (e) {
        return erroBanco(res, e);
    }
};

exports.delete = async (req, res) => {
    const { id } = req.params;

    try {
        const user = await User.findByPk(id);

        if (!user) {
            return res.status(404).json({ msg: 'Usuario não encontrado' });
        }

        await user.destroy();
        return res.status(200).json({ msg: 'Usuario deletado com sucesso' });
    } catch (e) {
        return erroBanco(res, e);
    }
};

exports.create = async (req, res) => {
    if (!req.body) {
        return res.status(400).json({ error: 'Body is required' });
    }

    const invalidos = camposInvalidos(req.body, ['nome', 'login', 'password']);
    if (invalidos.length > 0) {
        return res.status(400).json({ error: `Fields not valid: ${invalidos.join(', ')}` });
    }

    const { nome, login, password } = req.body;

    try {
        const hash = await bcrypt.hash(password, 10);
        await User.create({ nome, login, password: hash });

        return res.status(201).json({ msg: 'Operação realizada com sucesso', status: 201 });
    } catch (e) {
        console.log(e);
        return res.status(500).json({ msg: 'Erro ao criar usuario (o login já existe?)' });
    }
};

exports.update = async (req, res) => {
    const { id } = req.params;

    if (!req.body) {
        return res.status(400).json({ error: 'Body is required' });
    }

    const invalidos = camposInvalidos(req.body, ['nome', 'login']);
    if (invalidos.length > 0) {
        return res.status(400).json({ error: `Fields not valid: ${invalidos.join(', ')}` });
    }

    const { nome, login, password } = req.body;

    try {
        const user = await User.findByPk(id);

        if (!user) {
            return res.status(404).json({ msg: 'Usuario não encontrado' });
        }

        user.nome = nome;
        user.login = login;

        if (password) {
            user.password = await bcrypt.hash(password, 10);
        }

        await user.save();
        return res.status(200).json({ msg: 'Usuario atualizado com sucesso' });
    } catch (e) {
        return erroBanco(res, e);
    }
};

exports.login = async (req, res) => {
    if (!req.body) {
        return res.status(400).json({ error: 'Body is required' });
    }

    const invalidos = camposInvalidos(req.body, ['login', 'password']);
    if (invalidos.length > 0) {
        return res.status(400).json({ error: `Fields not valid: ${invalidos.join(', ')}` });
    }

    const { login, password } = req.body;

    try {
        const user = await User.findOne({ where: { login } });

        if (!user) {
            return res.status(404).json({ msg: 'Usuario não encontrado' });
        }

        const senhaOk = await bcrypt.compare(password, user.password);
        if (!senhaOk) {
            return res.status(401).json({ msg: 'senha inválida' });
        }

        const token = jwt.sign({ id: user.id }, SECRET, { expiresIn: '1h' });
        return res.status(200).json({ token });
    } catch (e) {
        return erroBanco(res, e);
    }
};