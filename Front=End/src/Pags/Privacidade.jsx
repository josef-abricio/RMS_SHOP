import Layout from '../assets/components/Layout';

export default function Privacidade() {
  return (
    <Layout>
      <article
        style={{
          background: '#FFFFFF',
          border: '1px solid var(--border-soft)',
          borderRadius: '22px',
          padding: '36px 40px',
          maxWidth: '860px',
          margin: '0 auto',
          boxShadow: 'var(--shadow-card)',
        }}
      >
        <span className="hero-badge" style={{ marginBottom: '12px' }}>
          LGPD • Lei nº 13.709/2018
        </span>
        <h1
          style={{
            fontFamily: 'var(--font-serif)',
            fontSize: '32px',
            marginBottom: '8px',
          }}
        >
          Política de Privacidade
        </h1>
        <p
          style={{
            fontSize: '13px',
            color: 'var(--text-muted)',
            marginBottom: '24px',
          }}
        >
          Última atualização: dezembro de 2026
        </p>

        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '18px',
            fontSize: '14px',
            lineHeight: 1.7,
            color: 'var(--text-secondary)',
          }}
        >
          <section>
            <h2
              style={{
                fontFamily: 'var(--font-serif)',
                fontSize: '20px',
                color: 'var(--text-primary)',
                marginBottom: '6px',
              }}
            >
              1. Quais dados coletamos
            </h2>
            <p>
              Para criar sua conta e processar seus pedidos, podemos coletar:{' '}
              <strong>nome completo</strong>, <strong>e-mail</strong>,{' '}
              <strong>WhatsApp</strong>, <strong>CPF</strong>,{' '}
              <strong>data de nascimento</strong> e{' '}
              <strong>endereço de entrega</strong>. Sua senha é armazenada de
              forma criptografada (hash) e nunca fica visível em texto puro.
            </p>
          </section>

          <section>
            <h2
              style={{
                fontFamily: 'var(--font-serif)',
                fontSize: '20px',
                color: 'var(--text-primary)',
                marginBottom: '6px',
              }}
            >
              2. Finalidade do uso
            </h2>
            <p>
              Seus dados são utilizados exclusivamente para: autenticação na
              plataforma, registro e acompanhamento de pedidos, entrega das
              peças compradas, atendimento ao cliente e cumprimento de
              obrigações legais.
            </p>
          </section>

          <section>
            <h2
              style={{
                fontFamily: 'var(--font-serif)',
                fontSize: '20px',
                color: 'var(--text-primary)',
                marginBottom: '6px',
              }}
            >
              3. Compartilhamento e segurança
            </h2>
            <p>
              A Ramos Shop <strong>não vende</strong> seus dados pessoais. O
              tráfego entre o site, nossa API e o banco de dados utiliza
              criptografia HTTPS/SSL. Apenas administradores autorizados têm
              acesso às informações necessárias para separar e entregar pedidos.
            </p>
          </section>

          <section>
            <h2
              style={{
                fontFamily: 'var(--font-serif)',
                fontSize: '20px',
                color: 'var(--text-primary)',
                marginBottom: '6px',
              }}
            >
              4. Seus direitos (Art. 18 da LGPD)
            </h2>
            <p>
              Você pode, a qualquer momento, acessar, corrigir ou excluir seus
              dados pessoais diretamente na área <strong>Meus dados</strong>{' '}
              (incluindo o botão <strong>Excluir minha conta</strong>, que apaga
              permanentemente seus registros do banco de dados).
            </p>
          </section>

          <section>
            <h2
              style={{
                fontFamily: 'var(--font-serif)',
                fontSize: '20px',
                color: 'var(--text-primary)',
                marginBottom: '6px',
              }}
            >
              5. Contato do encarregado de dados
            </h2>
            <p>
              Em caso de dúvidas ou solicitações sobre seus dados pessoais,
              entre em contato pelo e-mail{' '}
              <strong style={{ color: 'var(--accent)' }}>
                rmslarissa09@gmail.com
              </strong>{' '}
              ou pelo WhatsApp <strong>+55 859211700205</strong>.
            </p>
          </section>
        </div>
      </article>
    </Layout>
  );
}
