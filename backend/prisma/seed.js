const { PrismaClient } = require('@prisma/client')
const bcrypt = require('bcryptjs')

const prisma = new PrismaClient()

async function main() {
  console.log('Seeding database...')

  const adminPassword = await bcrypt.hash('admin123', 10)
  const userPassword = await bcrypt.hash('user123', 10)

  const admin = await prisma.user.upsert({
    where: { email: 'admin@empresa.com' },
    update: {},
    create: {
      name: 'Administrador',
      email: 'admin@empresa.com',
      password: adminPassword,
      role: 'admin',
    },
  })

  const curator = await prisma.user.upsert({
    where: { email: 'curador@empresa.com' },
    update: {},
    create: {
      name: 'Curador Técnico',
      email: 'curador@empresa.com',
      password: userPassword,
      role: 'curator',
    },
  })

  const contributor = await prisma.user.upsert({
    where: { email: 'colaborador@empresa.com' },
    update: {},
    create: {
      name: 'João Colaborador',
      email: 'colaborador@empresa.com',
      password: userPassword,
      role: 'contributor',
    },
  })

  const categories = await Promise.all([
    prisma.category.upsert({
      where: { id: 'cat-infra' },
      update: {},
      create: { id: 'cat-infra', name: 'Infraestrutura', description: 'Servidores, redes, VPN e configurações de ambiente', color: '#3b82f6', icon: 'server' },
    }),
    prisma.category.upsert({
      where: { id: 'cat-db' },
      update: {},
      create: { id: 'cat-db', name: 'Banco de Dados', description: 'Queries, migrações, backup e troubleshooting', color: '#10b981', icon: 'database' },
    }),
    prisma.category.upsert({
      where: { id: 'cat-dev' },
      update: {},
      create: { id: 'cat-dev', name: 'Desenvolvimento', description: 'Padrões de código, arquitetura e boas práticas', color: '#8b5cf6', icon: 'code' },
    }),
    prisma.category.upsert({
      where: { id: 'cat-support' },
      update: {},
      create: { id: 'cat-support', name: 'Suporte', description: 'Procedimentos de atendimento e resolução de chamados', color: '#f59e0b', icon: 'headphones' },
    }),
    prisma.category.upsert({
      where: { id: 'cat-security' },
      update: {},
      create: { id: 'cat-security', name: 'Segurança', description: 'Políticas, vulnerabilidades e melhores práticas', color: '#ef4444', icon: 'shield' },
    }),
  ])

  const tag1 = await prisma.tag.upsert({ where: { name: 'Firebird' }, update: {}, create: { name: 'Firebird' } })
  const tag2 = await prisma.tag.upsert({ where: { name: 'VPN' }, update: {}, create: { name: 'VPN' } })
  const tag3 = await prisma.tag.upsert({ where: { name: 'Windows Server' }, update: {}, create: { name: 'Windows Server' } })
  const tag4 = await prisma.tag.upsert({ where: { name: 'Linux' }, update: {}, create: { name: 'Linux' } })
  const tag5 = await prisma.tag.upsert({ where: { name: 'SQL' }, update: {}, create: { name: 'SQL' } })

  const article1 = await prisma.article.create({
    data: {
      title: 'Correção de Erro "lock conflict on no wait transaction" no Firebird',
      summary: 'Procedimento para resolver conflitos de lock em transações Firebird que causam bloqueio no sistema.',
      content: `<h2>Problema</h2><p>O sistema apresenta o erro <code>lock conflict on no wait transaction</code> ao tentar executar operações de escrita no banco de dados Firebird.</p><h2>Causa</h2><p>Este erro ocorre quando duas transações simultâneas tentam modificar o mesmo registro e uma delas está configurada com modo NO WAIT, impossibilitando a espera pelo desbloqueio.</p><h2>Solução</h2><h3>Passo 1: Identificar as transações bloqueadas</h3><pre><code>SELECT MON$TRANSACTION_ID, MON$STATE, MON$TIMESTAMP FROM MON$TRANSACTIONS WHERE MON$STATE = 1;</code></pre><h3>Passo 2: Encerrar a conexão problemática</h3><pre><code>DELETE FROM MON$ATTACHMENTS WHERE MON$ATTACHMENT_ID = [ID];</code></pre><h3>Passo 3: Verificar configuração do pool de conexões</h3><p>Ajuste o timeout de transação na aplicação para pelo menos 30 segundos.</p><h2>Prevenção</h2><ul><li>Implementar retry automático em transações</li><li>Revisar lógica de concorrência na aplicação</li><li>Monitorar conexões longas periodicamente</li></ul>`,
      status: 'published',
      criticality: 'high',
      authorId: admin.id,
      categoryId: categories[1].id,
      publishedAt: new Date(),
      tags: { create: [{ tag: { connect: { id: tag1.id } } }, { tag: { connect: { id: tag5.id } } }] },
    },
  })

  const article2 = await prisma.article.create({
    data: {
      title: 'Configuração de VPN Site-to-Site com OpenVPN',
      summary: 'Guia completo para configurar VPN entre filiais usando OpenVPN no Ubuntu Server.',
      content: `<h2>Requisitos</h2><ul><li>Ubuntu Server 20.04 ou superior</li><li>IP público fixo em ambas as pontas</li><li>Acesso root ao servidor</li></ul><h2>Instalação</h2><pre><code>apt update && apt install openvpn easy-rsa -y</code></pre><h2>Configuração da CA</h2><pre><code>make-cadir /etc/openvpn/easy-rsa\ncd /etc/openvpn/easy-rsa\n./easyrsa init-pki\n./easyrsa build-ca</code></pre><h2>Geração de Certificados</h2><pre><code>./easyrsa gen-req servidor nopass\n./easyrsa sign-req server servidor\n./easyrsa gen-dh</code></pre><h2>Arquivo de Configuração do Servidor</h2><pre><code>port 1194\nproto udp\ndev tun\nca /etc/openvpn/ca.crt\ncert /etc/openvpn/servidor.crt\nkey /etc/openvpn/servidor.key\ndh /etc/openvpn/dh.pem\nserver 10.8.0.0 255.255.255.0\nkeepalive 10 120\ncomp-lzo\npersist-key\npersist-tun</code></pre><h2>Habilitando IP Forwarding</h2><pre><code>echo 'net.ipv4.ip_forward=1' >> /etc/sysctl.conf\nsysctl -p</code></pre>`,
      status: 'published',
      criticality: 'medium',
      authorId: curator.id,
      categoryId: categories[0].id,
      publishedAt: new Date(),
      tags: { create: [{ tag: { connect: { id: tag2.id } } }, { tag: { connect: { id: tag4.id } } }] },
    },
  })

  const article3 = await prisma.article.create({
    data: {
      title: 'Procedimento de Reset de Senha do Active Directory',
      summary: 'Como realizar reset de senha de usuários no AD e desbloquear contas.',
      content: `<h2>Acesso ao AD</h2><p>Utilize o servidor <strong>SRV-AD-01</strong> com credenciais de administrador do domínio.</p><h2>Reset via PowerShell</h2><pre><code>Set-ADAccountPassword -Identity "usuario" -Reset -NewPassword (Read-Host -AsSecureString "Nova Senha")\nUnlock-ADAccount -Identity "usuario"\nSet-ADUser -Identity "usuario" -ChangePasswordAtLogon $true</code></pre><h2>Reset via GUI</h2><ol><li>Abrir <strong>Active Directory Users and Computers</strong></li><li>Localizar o usuário</li><li>Clique direito > Reset Password</li><li>Marcar "User must change password at next logon"</li><li>Confirmar</li></ol><h2>Verificação</h2><pre><code>Get-ADUser -Identity "usuario" -Properties LockedOut, PasswordExpired, PasswordLastSet</code></pre>`,
      status: 'pending_review',
      criticality: 'medium',
      authorId: contributor.id,
      categoryId: categories[3].id,
      tags: { create: [{ tag: { connect: { id: tag3.id } } }] },
    },
  })

  await prisma.articleView.createMany({
    data: [
      { articleId: article1.id, userId: curator.id },
      { articleId: article1.id, userId: contributor.id },
      { articleId: article1.id },
      { articleId: article2.id, userId: admin.id },
      { articleId: article2.id, userId: contributor.id },
    ],
  })

  await prisma.comment.create({
    data: {
      articleId: article1.id,
      userId: curator.id,
      content: 'Excelente artigo! Já precisei dessa solução 3 vezes no mês passado.',
    },
  })

  console.log('✅ Seed concluído!')
  console.log('\nCredenciais de acesso:')
  console.log('Admin:       admin@empresa.com / admin123')
  console.log('Curador:     curador@empresa.com / user123')
  console.log('Colaborador: colaborador@empresa.com / user123')
}

main()
  .catch((e) => { console.error(e); process.exit(1) })
  .finally(async () => { await prisma.$disconnect() })
