const connection = require('../database/connection');

module.exports = {
  async index(request, response) {
    const { page = 1 } = request.query;

    const [count] = await connection('incidents').count();

    const incidents = await connection('incidents')
      .join('ngos', 'ngos.id', '=', 'incidents.ngo_id')
      .limit(5)
      .offset((page - 1) * 5)
      // Without the ngo_id: it is the login of the NGO, and this list is public.
      .select(
        'incidents.id',
        'incidents.title',
        'incidents.description',
        'incidents.value',
        'ngos.name',
        'ngos.email',
        'ngos.whatsapp',
        'ngos.city',
        'ngos.state'
      );

    response.header('X-Total-Count', count['count(*)']);

    return response.json(incidents);
  },

  async create(request, response) {
    const { title, description, value } = request.body;
    const ngo_id = request.headers.authorization;

    const ngo = await connection('ngos').where('id', ngo_id).select('id').first();

    if (!ngo) {
      return response.status(401).json({ error: 'Operation not permitted.' });
    }

    const [id] = await connection('incidents').insert({
      ngo_id,
      title,
      description,
      value,
    });

    return response.json({ id });
  },
  async delete(request, response) {
    const { id } = request.params;
    const ngo_id = request.headers.authorization;

    const incident = await connection('incidents').where('id', id).select('ngo_id').first();

    if (!incident) {
      return response.status(404).json({ error: 'Incident not found.' });
    }

    if (incident.ngo_id !== ngo_id) {
      return response.status(401).json({ error: 'Operation not permitted.' });
    }

    await connection('incidents').where('id', id).delete();

    return response.status(204).send();
  },
};
