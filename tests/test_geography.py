import hashlib
import json
from pathlib import Path
import sys
import unittest

ROOT=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT/'scripts'))
from geography import classify_geography

DICTIONARY=json.loads((ROOT/'data/config/places.json').read_text(encoding='utf-8'))


class GeographyTests(unittest.TestCase):
    def classify(self, text):
        return classify_geography(text, DICTIONARY)[1]

    def test_first_reference_not_dictionary_order_or_later_state(self):
        for text,uf in [
            ('Belo Horizonte e Florianópolis', 'MG'),
            ('Espírito Santo e Minas Gerais; antes houve debate em Salvador.', 'ES'),
            ('Santa Catarina, em Florianópolis; depois Porto Alegre.', 'SC'),
            ('Porto União recebe o debate.', 'SC'),
            ('Debate em BH e Fortaleza', 'MG'),
            ('Encontro em MG, depois Salvador.', 'MG'),
            ('Minas recebe o programa.', 'MG'),
            ('População capixaba participa.', 'ES'),
            ('Federação de Minas Gerais', 'MG'),
            ('Representante da FECOMÉRCIO-SC', 'SC'),
        ]:
            with self.subTest(text=text):self.assertEqual(self.classify(text)['uf'],uf)

    def test_political_identifications_do_not_classify(self):
        for text in ['Deputado Da Vitoria explica o programa.',
                     'Deputado (Republicanos-PB)', 'DEP. JORGE GOETTEN REPUBLICANOS - SC',
                     'DEP. DOMINGOS SÁVIO PL -MG', 'Deputado Silva (SP)',
                     '@HugoMottaPB lança o programa.', 'Veja https://example.org/SP/Salvador']:
            with self.subTest(text=text):self.assertIsNone(self.classify(text)['uf'])
        geo=self.classify('Hugo Motta (Republicanos-PB) debate em Salvador (BA).')
        self.assertEqual(geo['uf'],'BA')
        self.assertEqual(geo['ignoredPoliticalMentions'][0]['uf'],'PB')
        self.assertEqual(self.classify('Deputado Da Vitoria em Vitória (ES).')['evidence']['text'],'Vitória')

    def test_ambiguous_words_and_long_names(self):
        for text in ['Para debater o programa.', 'VAMOS PARA O DEBATE.',
                     'Uma vitória para os trabalhadores.', 'Se o programa for aprovado.']:
            with self.subTest(text=text):self.assertIsNone(self.classify(text)['uf'])
        self.assertEqual(self.classify('Debate no Pará e em São Paulo')['uf'],'PA')
        self.assertEqual(self.classify('Debate no Para')['uf'],'PA')
        geo=self.classify('Mato Grosso do Sul, depois Mato Grosso')
        self.assertEqual(geo['uf'],'MS')
        self.assertEqual([m['uf'] for m in geo['mentions']],['MS','MT'])

    def test_city_mentions_order_and_original_offsets(self):
        text='📍 AÇÃO em São Luís (MA); depois Vitória (ES) e São Luís.'
        places,geo=classify_geography(text,DICTIONARY)
        self.assertEqual([p['city'] for p in places],['São Luís','Vitória'])
        for mention in geo['mentions']:
            self.assertEqual(text[mention['start']:mention['end']],mention['text'])
        self.assertEqual(geo['uf'],'MA')
        self.assertEqual(classify_geography('Estado de São Paulo',DICTIONARY)[0],[])

    def test_every_reviewed_description_matches_independent_reading(self):
        fixture=json.loads((ROOT/'tests/fixtures/geography-review.json').read_text(encoding='utf-8'))
        data=json.loads((ROOT/'public/data/dashboard.json').read_text(encoding='utf-8'))
        expected={r['descriptionSha256']:r['expectedUf'] for r in fixture['texts']}
        matched=0
        for record in data['records']+data['news']:
            digest=hashlib.sha256(record['description'].encode()).hexdigest()
            if digest not in expected:continue
            matched+=1
            with self.subTest(sheet=record['sourceSheet'],row=record['sourceRow']):
                self.assertEqual(self.classify(record['description'])['uf'],expected[digest])
                self.assertEqual(record['geography']['uf'],expected[digest])
        if data['meta']['sourceSha256']==fixture['sourceSha256']:
            self.assertEqual(matched,fixture['reviewedRecords'])


if __name__=='__main__':unittest.main()
