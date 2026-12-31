const generateUniqueId = require('../utils/generateUniqueId');

const connection = require('../database/connection');

module.exports = {
  async index(request, response) {
    // Sem o id: ele é o login da ONG, e esta lista é pública.
    const ongs = await connection('ongs').select('name', 'email', 'whatsapp', 'city', 'uf');

    return response.json(ongs);
  },

  async create(request, response) {
    const { name, email, whatsapp, city, uf } = request.body;

    const id = generateUniqueId();

    await connection('ongs').insert({
      id,
      name,
      email,
      whatsapp,
      city,
      uf,
    });

    return response.json({ id });
  },
};
