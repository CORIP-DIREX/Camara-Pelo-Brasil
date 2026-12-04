import unittest
import importlib.util
from pathlib import Path
spec=importlib.util.spec_from_file_location('importer',Path(__file__).resolve().parents[1]/'scripts/import_data.py')
module=importlib.util.module_from_spec(spec);spec.loader.exec_module(module)

class ImporterTests(unittest.TestCase):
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
