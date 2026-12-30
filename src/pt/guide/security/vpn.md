---
translation_locale: pt
translation_source: /guide/security/vpn.md
translation_source_hash: 10d5236f3c1b252f5b90347791580363e4fae1e5d306fc2aacdfffdf8cf94e9e
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# Redes privadas virtuais {#virtual-private-networks}

Uma <abbr title="Virtual Private Network">VPN</abbr> é um controle de rede que limita quem pode acessar os serviços do Iroha. Ela é mais útil em implantações privadas e de consórcio, nas quais validadores, backends de aplicações e operadores devem se comunicar por endereços privados em vez de rotas abertas da internet.

Uma VPN não substitui as chaves de nós do Iroha, as chaves de contas, as permissões, as regras de firewall, o monitoramento nem o armazenamento seguro de chaves. Trate-a como uma camada do perímetro da implantação: a VPN restringe o alcance da rede, enquanto a configuração e a governança do Iroha decidem quais nós e contas são confiáveis.

## Quando usar uma VPN {#when-to-use-a-vpn}

Use uma VPN quando:

- os validadores são operados por organizações diferentes ou em ambientes de hospedagem diferentes
- o Torii deve ser acessível somente para backends de aplicações, operadores ou clientes confiáveis
- métricas, logs, SSH ou outros endpoints de administração devem permanecer em uma rede privada de operadores
- uma rede de testes ou de homologação deve reproduzir os controles de acesso de produção sem expor endpoints públicos

Uma VPN não é obrigatória em todas as implantações. Redes públicas podem expor intencionalmente o Torii por meio de um gateway público, balanceador de carga ou proxy reverso. Mesmo nesse caso, mantenha o tráfego peer-to-peer dos validadores e os endpoints de administração em uma rede restrita sempre que possível.

::: tip

Uma VPN de navegador protege somente o tráfego desse navegador. Ela não protege `iroha3d` nem o tráfego da CLI, do SDK, de SSH, de métricas ou de backup, a menos que esses processos sejam roteados pela mesma rede privada.

:::

## Padrão de implantação {#deployment-pattern}

Em uma malha privada de validadores, dê a cada validador um endereço VPN estável ou um nome DNS privado. Passe o endereço VPN ao criar cada nó:

```bash
kagami node init --dir ./node \
  --public-address 10.20.0.11:1337 --api-address 10.20.0.11:8080
```

Em seguida, `kagami network create` coloca todos os endereços VPN no `network.toml` compartilhado:

```toml
trusted_peers = [
  "PUBLIC_KEY_1@10.20.0.11:1337",
  "PUBLIC_KEY_2@10.20.0.12:1337",
  "PUBLIC_KEY_3@10.20.0.13:1337",
  "PUBLIC_KEY_4@10.20.0.14:1337",
]
```

No `config.toml` de cada nó, vincule também o listener peer-to-peer ao endereço VPN. `kagami node init` o vincula a todas as interfaces, `0.0.0.0`:

```toml
[network]
address = "10.20.0.11:1337"
public_address = "10.20.0.11:1337"

[torii]
address = "10.20.0.11:8080"
```

Use o endereço atribuído ao nó atual em `network.address` e `network.public_address`. Os endereços em `trusted_peers` devem ser acessíveis a partir da tabela de rotas da VPN de todos os nós.

As configurações do cliente e da CLI devem apontar para um endpoint do Torii acessível pela VPN ou por um gateway interno controlado:

```toml
torii_url = "http://10.20.0.11:8080"
```

Se o Torii precisar estar disponível fora da VPN, coloque-o atrás de um proxy reverso ou balanceador de carga que forneça TLS, autenticação, limitação de taxa de requisições e registro de logs. Evite expor portas peer-to-peer brutas ou endpoints de administração diretamente à internet pública.

## Regras de firewall {#firewall-rules}

Use regras de firewall no host e na nuvem mesmo quando houver uma VPN:

| Serviço | Acesso recomendado |
| --- | --- |
| Porta peer-to-peer | Somente endereços VPN de outros validadores |
| Torii | Backends de aplicações, operadores ou intervalos VPN de clientes confiáveis |
| Métricas e verificações de integridade | Sistemas de monitoramento na rede de operadores |
| SSH e administração | Host bastião, intervalo VPN de operadores privilegiados ou processo de acesso de emergência |
| Backups e replicação de armazenamento | Sistemas de backup em uma rede privada |

Regras de negação por padrão são mais fáceis de auditar do que regras de permissão amplas. Quando um novo nó entrar na rede, atualize primeiro a associação à VPN e a lista de permissões do firewall e, em seguida, inicie o nó.

## Lista de verificação operacional {#operational-checklist}

- Escolha uma implementação de VPN auditada e com manutenção ativa, como WireGuard, IPsec ou uma rede privada gerenciada aprovada pela organização.
- Use credenciais de VPN exclusivas para cada host e operador. Não compartilhe chaves de VPN entre validadores.
- Mantenha as credenciais de VPN separadas das chaves privadas do Iroha e do material de assinatura do gênesis.
- Monitore a latência da VPN, a perda de pacotes, as reconexões e as mudanças de rota. O consenso é sensível à instabilidade prolongada da rede.
- Teste o MTU efetivo. A fragmentação de pacotes pode parecer uma falha intermitente de um nó ou do Torii.
- Documente quais intervalos da VPN têm permissão para acessar os endpoints peer-to-peer, do Torii, de métricas, de SSH e de backup.
- Faça a rotação das credenciais de VPN quando um host, uma conta de operador ou uma organização sair da rede.
- Evite que um único gateway VPN seja a única rota entre os validadores. Planeje gateways redundantes ou rotas site a site para redes de produção.
- Inclua falhas de VPN nos exercícios de resposta a incidentes, para que os operadores saibam distinguir uma partição de rede de uma falha do processo do Iroha.

## Páginas relacionadas {#related-pages}

- [Princípios de segurança](/pt/guide/security/security-principles.md)
- [Segurança operacional](/pt/guide/security/operational-security.md)
- [Chaves para a implantação da rede](/pt/guide/configure/keys-for-network-deployment.md)
- [Gerenciamento de nós](/pt/guide/configure/peer-management.md)
- [Referência da configuração do nó](/pt/reference/peer-config/index.md)
