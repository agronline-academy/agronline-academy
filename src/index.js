export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/api/health") {
      try {
        await env.DB.prepare("SELECT 1").first();

        return Response.json({
          status: "ok",
          platform: "AGRONLINE Academy",
          database: "connected"
        });
      } catch (error) {
        return Response.json({
          status: "error",
          message: "Database connection failed"
        }, { status: 500 });
      }
    }

    if (url.pathname === "/api/cursos") {
      try {
        const { results } = await env.DB.prepare(`
          SELECT
            id,
            nome_curso,
            categoria,
            nivel,
            duracao_meses,
            mensalidade_mt,
            taxa_inscricao_mt,
            mensalidade_promocional_mt,
            vagas_promocionais,
            vagas_promocionais_ocupadas,
            modalidade
          FROM cursos
          WHERE estado = 'activo'
          ORDER BY id
        `).all();

        return Response.json({
          status: "ok",
          total: results.length,
          cursos: results
        });
      } catch (error) {
        return Response.json({
          status: "error",
          message: "Não foi possível carregar os cursos."
        }, { status: 500 });
      }
    }

    return env.ASSETS.fetch(request);
  }
};
