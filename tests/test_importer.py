import unittest
import importlib.util
import json
import tempfile
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'scripts'))
spec=importlib.util.spec_from_file_location('importer',Path(__file__).resolve().parents[1]/'scripts/import_data.py')
module=importlib.util.module_from_spec(spec);spec.loader.exec_module(module)

class ImporterTests(unittest.TestCase):
    def test_sheet_order_controls_report_tabs_even_when_names_change(self):
        workbook=module.openpyxl.Workbook()
        first=workbook.active
        first.title='Notícia Programa'
        second=workbook.create_sheet('Base')
        for sheet,description in [(first,'Debate em Salvador'),(second,'Debate em Belo Horizonte')]:
            sheet.append(module.HEADERS)
            sheet.append(['08/12/2026','Instagram','Feed',description,'https://example.com/post','-',10,1,2,3])
        dictionary=json.loads((module.ROOT/'data/config/places.json').read_text(encoding='utf-8'))
        direct,indirect=module.source_sheets(workbook)
        self.assertEqual((direct,indirect),('Notícia Programa','Base'))
        self.assertEqual(module.read_sheet(workbook,direct,dictionary)[0][0]['geography']['uf'],'BA')
        self.assertEqual(module.read_sheet(workbook,indirect,dictionary)[0][0]['geography']['uf'],'MG')
        workbook.move_sheet(second,offset=-1)
        self.assertEqual(module.source_sheets(workbook),('Base','Notícia Programa'))
        second.title='Nova primeira aba'
        first.title='Nova segunda aba'
        self.assertEqual(module.source_sheets(workbook),('Nova primeira aba','Nova segunda aba'))

    def test_two_source_sheets_are_required(self):
        with self.assertRaisesRegex(ValueError,'pelo menos duas abas'):
            module.source_sheets(module.openpyxl.Workbook())

    def test_local_source_and_explicit_override(self):
        with tempfile.TemporaryDirectory() as directory:
            root=Path(directory)
            config={'workbook':'data/source/default.xlsx'}
            self.assertEqual(module.resolve_source(config,root=root),root/'data/source/default.xlsx')
            local=root/'data/config/source.local.json'
            local.parent.mkdir(parents=True)
            local.write_text(json.dumps({'workbook':str(root/'network/current.xlsx')}),encoding='utf-8')
            self.assertEqual(module.resolve_source(config,root=root),root/'network/current.xlsx')
            self.assertEqual(module.resolve_source(config,'manual.xlsx',root),root/'manual.xlsx')

    def test_missing_source_does_not_reuse_the_old_workbook(self):
        with tempfile.TemporaryDirectory() as directory:
            root=Path(directory)
            local=root/'data/config/source.local.json'
            local.parent.mkdir(parents=True)
            local.write_text(json.dumps({'workbook':'missing.xlsx'}),encoding='utf-8')
            source=module.resolve_source({'workbook':'old.xlsx'},root=root)
            self.assertEqual(source,root/'missing.xlsx')
            with self.assertRaises(FileNotFoundError):source.read_bytes()
            local.write_text('{}',encoding='utf-8')
            with self.assertRaises(ValueError):module.resolve_source({'workbook':'old.xlsx'},root=root)

    def test_missing_vs_zero(self):
        self.assertIsNone(module.metric('-','teste'))
        self.assertIsNone(module.metric(None,'teste'))
        self.assertEqual(module.metric(0,'teste'),0)
        for value in [-1,1.2,'100','inválido',True]:
            with self.assertRaises(ValueError):module.metric(value,'teste')

    def test_dates(self):
        self.assertEqual(module.iso_date('31/12/2026','teste'),'2026-12-31')
        with self.assertRaises(ValueError):module.iso_date('31/02/2026','teste')

    def test_geography_and_numeric_links(self):
        dictionary=[{'city':'São Paulo','uf':'SP','region':'Sudeste','aliases':['São Paulo']}]
        self.assertEqual(len(module.places_in('DEBATE EM SAO PAULO',dictionary)),1)
        self.assertEqual(module.places_in('Deputado (Partido-SP)',dictionary),[])
        self.assertIsNone(module.safe_url(18118064299873100))

if __name__=='__main__':unittest.main()
