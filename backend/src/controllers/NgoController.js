const generateUniqueId = require('../utils/generateUniqueId');

const connection = require('../database/connection');

module.exports = {
  async index(request, response) {
    // Without the id: it is the login of the NGO, and this list is public.
    const ngos = await connection('ngos').select('name', 'email', 'whatsapp', 'city', 'state');

    return response.json(ngos);
  },

  async create(request, response) {
    const { name, email, whatsapp, city, state } = request.body;

    const id = generateUniqueId();

    await connection('ngos').insert({
      id,
      name,
      email,
      whatsapp,
      city,
      state,
    });

    return response.json({ id });
  },
};
