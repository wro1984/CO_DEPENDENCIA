"""Gera tests/fixtures/pacote.json com as funções do PRÓPRIO MAPI (dependencia_app.py), com números inventados.

    MAPI_DIR=/caminho/do/mapi5 python3 tests/gerar_fixture.py

A pessoa de teste é A0001 / lago-vento-pedra (a mesma do pacote de exemplo do HUB). Os locais são cidades de verdade (a posição no mapa vem
do arquivo do IBGE do app), mas regionais, clusters, ATs e TODOS os números são inventados. O conteúdo passa pelas mesmas funções da
publicação (montar_dados + coletar + montar_pacote), com compressão ligada para exercitar o caminho gzip.
Desde a 0.3.0 as linhas trazem a coluna TIPOS_OS (SELECT v3): atividades e com chamada de cada linha divididas por acrônimo (os de
tipos-os.js e um fora da tabela, AL_MT); o mês é a soma dos dias, acrônimo por acrônimo.
"""
import json
import os
import random
import sys
from datetime import date, datetime, timedelta
from unittest import mock

sys.path.insert(0, os.environ["MAPI_DIR"])
import dependencia_app as dep  # noqa: E402
import hub  # noqa: E402

MAT, CHAVE = "A0001", "lago-vento-pedra"
REF = date(2026, 12, 9)                           # quarta-feira
rnd = random.Random(7)

# (CNL, AT, regional, sigla, cluster, UF, estado, cidade, lat, lon do cluster, lat, lon da cidade, ES, AT_NOME, base de atividades, base de dependência)
LOCAIS = [
    ("11000", "AA", "Regional Sao Paulo Capital", "SPC", "SP/Norte", "SP", "São Paulo", "São Paulo", -23.50, -46.65, -23.55, -46.63, "LP", "VILA ALFA", 60, 0.14),
    ("11000", "AB", "Regional Sao Paulo Capital", "SPC", "SP/Sul", "SP", "São Paulo", "São Paulo", -23.65, -46.70, -23.55, -46.63, "JB", "VILA BETA", 48, 0.11),
    ("11000", "AC", "Regional Sao Paulo Capital", "SPC", "SP/Sul", "SP", "São Paulo", "São Paulo", -23.65, -46.70, -23.55, -46.63, "JB", "VILA GAMA", 35, 0.17),
    ("11019", "AA", "Regional Sao Paulo Interior", "SPI", "Campinas", "SP", "São Paulo", "Campinas", -22.90, -47.06, -22.91, -47.06, "CP", "JARDIM DELTA", 40, 0.09),
    ("11041", "", "Regional Sao Paulo Interior", "SPI", "Araraquara", "SP", "São Paulo", "Araraquara", -21.79, -48.18, -21.79, -48.18, "AQ", "", 22, 0.13),
    ("21001", "", "Regional Rio de Janeiro", "RJ", "Rio Capital", "RJ", "Rio de Janeiro", "Rio de Janeiro", -22.91, -43.17, -22.91, -43.17, "RJ", "", 52, 0.12),
    ("21002", "", "Regional Rio de Janeiro", "RJ", "Niterói", "RJ", "Rio de Janeiro", "Niterói", -22.88, -43.10, -22.88, -43.10, "NI", "", 25, 0.10),
    ("27001", "", "Regional Rio de Janeiro", "RJ", "Vitória", "ES", "Espírito Santo", "Vitória", -20.32, -40.34, -20.32, -40.34, "VT", "", 18, 0.16),
    ("31001", "", "Regional Minas", "MG", "Belo Horizonte", "MG", "Minas Gerais", "Belo Horizonte", -19.92, -43.94, -19.92, -43.94, "BH", "", 44, 0.15),
    ("31002", "", "Regional Minas", "MG", "Uberlândia", "MG", "Minas Gerais", "Uberlândia", -18.92, -48.28, -18.92, -48.28, "UB", "", 20, 0.08),
    ("41001", "", "Regional Sul", "SUL", "Curitiba", "PR", "Paraná", "Curitiba", -25.43, -49.27, -25.43, -49.27, "CT", "", 38, 0.12),
    ("41002", "", "Regional Sul", "SUL", "Londrina", "PR", "Paraná", "Londrina", -23.31, -51.16, -23.31, -51.16, "LD", "", 21, 0.10),
    ("51001", "", "Regional Sul", "SUL", "Porto Alegre", "RS", "Rio Grande do Sul", "Porto Alegre", -30.03, -51.23, -30.03, -51.23, "PA", "", 36, 0.14),
    ("48001", "", "Regional Sul", "SUL", "Florianópolis", "SC", "Santa Catarina", "Florianópolis", -27.59, -48.55, -27.59, -48.55, "FL", "", 24, 0.11),
    ("61001", "", "Regional Centro-Oeste", "CO", "Brasília", "DF", "Distrito Federal", "Brasília", -15.78, -47.93, -15.78, -47.93, "BR", "", 30, 0.18),
    ("62001", "", "Regional Centro-Oeste", "CO", "Goiânia", "GO", "Goiás", "Goiânia", -16.68, -49.25, -16.68, -49.25, "GO", "", 26, 0.13),
    ("71001", "", "Regional Nordeste", "NE", "Salvador", "BA", "Bahia", "Salvador", -12.97, -38.50, -12.97, -38.50, "SA", "", 32, 0.20),
    ("81001", "", "Regional Nordeste", "NE", "Recife", "PE", "Pernambuco", "Recife", -8.05, -34.88, -8.05, -34.88, "RE", "", 28, 0.17),
    ("85001", "", "Regional Nordeste", "NE", "Fortaleza", "CE", "Ceará", "Fortaleza", -3.73, -38.52, -3.73, -38.52, "FO", "", 27, 0.19),
]


# acrônimos e peso (Instalação, Alteração e Reparo; AL_MT fica fora da tabela, só no total)
ACRS = [("IN_B", 18), ("IN_BTV", 6), ("IN_3P", 3), ("IN_BL", 4), ("IN_TV", 2), ("AL_MEB", 5), ("AL_MELB", 2), ("AL_EL", 1), ("UP_B", 3),
        ("TT_B", 30), ("TT_L", 6), ("TT_TV", 8), ("AL_MT", 1)]


def dividir(a, c):
    """Divide a atividades (c com chamada) entre os acrônimos: {acr: [a, c]} com a soma exata."""
    pesos = [rnd.uniform(0.5, 1.5) * w for _, w in ACRS]
    tot = sum(pesos)
    q = [int(a * p / tot) for p in pesos]
    for _ in range(a - sum(q)):
        q[rnd.randrange(len(q))] += 1
    ch = [0] * len(q)
    for _ in range(c):
        livres = [i for i in range(len(q)) if ch[i] < q[i]]
        ch[rnd.choice(livres)] += 1
    return {ACRS[i][0]: [q[i], ch[i]] for i in range(len(q)) if q[i]}


def tipos_os(d):
    return ";".join(f"{k}:{v[0]}:{v[1]}" for k, v in sorted(d.items())) or None


def linhas_do_mock():
    dias = [REF - timedelta(days=n) for n in range(209, -1, -1)]      # 210 dias de base
    por_dia = {}
    for d in dias:
        for L in LOCAIS:
            fator = 0.55 if d.weekday() == 6 else (0.8 if d.weekday() == 5 else 1.0)
            a = max(0, int(L[14] * fator * rnd.uniform(0.8, 1.2)))
            # um dia ruim em Salvador (dependência alta) para o app mostrar "Crítico"
            dep_ = L[15] * (1.9 if (L[7] == "Salvador" and d == REF) else 1.0) * rnd.uniform(0.7, 1.3)
            c = min(a, int(round(a * dep_)))
            por_dia[(d, L[0], L[1])] = (a, c, dividir(a, c))

    def base(L):
        return dict(CNL=L[0], AT_=L[1] or None, REG_ACR=L[3], REGIONAL=L[2], CLUSTER_=L[4], UF_=L[5], ESTADO_=L[6], CIDADE_=L[7],
                    CLUSTER_LATITUDE=L[8], CLUSTER_LONGITUDE=L[9], ESTADO_LATITUDE=L[10], ESTADO_LONGITUDE=L[11], CIDADE_LATITUDE=L[10],
                    CIDADE_LONGITUDE=L[11], ES_=L[12], ES_NOME=L[12], AT_NOME=L[13] or None, REDE="VIVO1" if L[0][0] == "1" else "VIVO2")
    out = []
    for d in dias[-60:]:
        for L in LOCAIS:
            a, c, t = por_dia[(d, L[0], L[1])]
            out.append(dict(base(L), PERIODO="DATA", DATA=datetime(d.year, d.month, d.day), QUANTIDADE_DIAS=1, QTD_ATIVIDADES=a, QTD_ATIVIDADES_COM_CHAMADA=c,
                            TIPOS_OS=tipos_os(t)))
    meses = sorted({date(d.year, d.month, 1) for d in dias if d >= date(2026, 6, 1)})
    for m in meses:
        ds = [d for d in dias if d.year == m.year and d.month == m.month]
        qd = REF.day if (m.year, m.month) == (REF.year, REF.month) else len(ds)
        for L in LOCAIS:
            a = sum(por_dia[(d, L[0], L[1])][0] for d in ds)
            c = sum(por_dia[(d, L[0], L[1])][1] for d in ds)
            t = {}
            for d in ds:
                for k, (x, y) in por_dia[(d, L[0], L[1])][2].items():
                    t.setdefault(k, [0, 0])
                    t[k][0] += x
                    t[k][1] += y
            out.append(dict(base(L), PERIODO="MES", DATA=datetime(m.year, m.month, 1), QUANTIDADE_DIAS=qd, QTD_ATIVIDADES=a, QTD_ATIVIDADES_COM_CHAMADA=c,
                            TIPOS_OS=tipos_os(t)))
    return out


def main():
    import base64

    conteudo = dep.coletar(linhas_do_mock())
    conteudo["gerado_em"] = "2026-12-10T12:00:00+00:00"
    salt = os.urandom(16)
    chave = hub.chave_do_codigo(CHAVE, salt)             # a mesma derivação do HUB (PBKDF2-SHA256, 600 mil voltas, chave normalizada)
    pessoa = {"matricula": MAT, "salt": salt, "chave": chave, "push_secret": None}
    with mock.patch.object(dep, "ZIP_ACIMA", 1000):
        pacote = dep.montar_pacote(conteudo, [pessoa])
    assert pacote["dados"].get("z") == "gzip"
    saida = {"hub": {"matricula": MAT, "chave": CHAVE, "salt": base64.b64encode(salt).decode(), "iter": hub.ITERACOES},
             "pacote": pacote, "esperado": json.loads(json.dumps(conteudo))}
    os.makedirs(os.path.join(os.path.dirname(__file__), "fixtures"), exist_ok=True)
    with open(os.path.join(os.path.dirname(__file__), "fixtures", "pacote.json"), "w", encoding="utf-8") as f:
        json.dump(saida, f, ensure_ascii=False)
    print("fixture:", len(saida["esperado"]["dados"]["rl"]), "linhas;", sum(1 for _ in saida["esperado"]["dados"]["locs"]), "locais")


if __name__ == "__main__":
    main()
