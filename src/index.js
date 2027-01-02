
export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // Verificar ligação à base de dados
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
          message: "Falha na ligação à base de dados."
        }, { status: 500 });
      }
    }

    // Carregar cursos activos
    if (url.pathname === "/api/cursos" && request.method === "GET") {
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

    // Receber e guardar inscrições
    if (url.pathname === "/api/inscricoes") {

      if (request.method !== "POST") {
        return Response.json({
          status: "error",
          message: "Método não permitido."
        }, { status: 405 });
      }

      try {
        const dados = await request.json();

        const nome = String(dados.nome_completo || "").trim();
        const email = String(dados.email || "").trim().toLowerCase();
        const telefone = String(dados.telefone || "").trim();
        const curso = String(dados.curso || "").trim();
        const nivel = String(dados.nivel || "").trim();

        if (!nome || !email || !telefone || !curso) {
          return Response.json({
            status: "error",
            message: "Preencha todos os campos obrigatórios."
          }, { status: 400 });
        }

        if (nome.length > 150 || email.length > 150 ||
            telefone.length > 30 || curso.length > 150 ||
            nivel.length > 100) {
          return Response.json({
            status: "error",
            message: "Um ou mais campos excedem o limite permitido."
          }, { status: 400 });
        }

        const emailValido = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

        if (!emailValido) {
          return Response.json({
            status: "error",
            message: "Introduza um endereço de e-mail válido."
          }, { status: 400 });
        }

        const resultado = await env.DB.prepare(`
          INSERT INTO inscricoes
            (nome_completo, email, telefone, curso, nivel)
          VALUES (?, ?, ?, ?, ?)
        `).bind(
          nome,
          email,
          telefone,
          curso,
          nivel || null
        ).run();

        return Response.json({
          status: "ok",
          message: "Inscrição recebida com sucesso.",
          inscricao_id: resultado.meta.last_row_id,
          estado: "pendente"
        }, { status: 201 });

      } catch (error) {
        return Response.json({
          status: "error",
          message: "Não foi possível registar a inscrição."
        }, { status: 500 });
      }
    }

    return env.ASSETS.fetch(request);
  }
};
