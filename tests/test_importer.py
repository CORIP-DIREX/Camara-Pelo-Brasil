import unittest
import importlib.util
import json
import tempfile
from pathlib import Path
spec=importlib.util.spec_from_file_location('importer',Path(__file__).resolve().parents[1]/'scripts/import_data.py')
module=importlib.util.module_from_spec(spec);spec.loader.exec_module(module)

class ImporterTests(unittest.TestCase):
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
