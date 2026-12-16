const Garantia = require("../models/Garantia.js");
const Cliente = require("../models/Cliente.js");
const Servico = require("../models/Servico.js");

exports.findAll = async (req, res) => {
    Garantia.findAll({ include: [Cliente, Servico] }).then((garantias) => {
        return res.status(200).json(garantias);
    }).catch((e) => {
        const ret = {
            msg: "Erro no banco de dados",
            exp: e,
        };
        return res.status(500).json(ret);
    });
};

exports.create = async (req, res) => {
    const { dataInicio, dataFim, descricao, clienteId, servicoId } = req.body;

    if (!dataInicio || !dataFim || !clienteId || !servicoId) {
        return res.status(400).json({ msg: "Campos obrigatórios: dataInicio, dataFim, clienteId, servicoId" });
    }

    Garantia.create({ dataInicio, dataFim, descricao, clienteId, servicoId }).then((garantia) => {
        return res.status(201).json(garantia);
    }).catch((e) => {
        const ret = {
            msg: "Erro ao criar garantia",
            exp: e,
        };
        return res.status(500).json(ret);
    });
};

exports.findById = async (req, res) => {
    const { id } = req.params;
    Garantia.findByPk(id, { include: [Cliente, Servico] })
        .then((garantia) => {
            if (!garantia) return res.status(404).json({ msg: "Garantia não encontrada" });
            return res.status(200).json(garantia);
        })
        .catch((e) => res.status(500).json({ msg: "Erro no banco de dados", exp: e }));
};

exports.update = async (req, res) => {
    const { id } = req.params;
    const { dataInicio, dataFim, descricao, clienteId, servicoId } = req.body;

    Garantia.update(
        { dataInicio, dataFim, descricao, clienteId, servicoId },
        { where: { id } }
    )
        .then(([atualizados]) => {
            if (!atualizados) return res.status(404).json({ msg: "Garantia não encontrada" });
            return res.status(200).json({ msg: "Garantia atualizada com sucesso" });
        })
        .catch((e) => res.status(500).json({ msg: "Erro ao atualizar garantia", exp: e }));
};

exports.delete = async (req, res) => {
    const { id } = req.params;
    Garantia.destroy({ where: { id } })
        .then((deletados) => {
            if (!deletados) return res.status(404).json({ msg: "Garantia não encontrada" });
            return res.status(200).json({ msg: "Garantia deletada com sucesso" });
        })
        .catch((e) => res.status(500).json({ msg: "Erro ao deletar garantia", exp: e }));
};