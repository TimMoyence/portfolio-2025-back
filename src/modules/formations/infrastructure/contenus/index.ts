import {
  mapperAuMoinsUn,
  type AuMoinsUn,
} from '../../../../common/domain/objets/au-moins-un';
import type { ContenuDeCours } from '../../domain/cours/stockage/CoursStocke';
import { typographierEnProfondeur } from '../../domain/cours/formule/Typographie';
import { COURS_B1_01 } from './b1/b1-01/b1-01.cours';
import { COURS_B1_02 } from './b1/b1-02/b1-02.cours';
import { COURS_B1_03 } from './b1/b1-03/b1-03.cours';
import { COURS_B1_04 } from './b1/b1-04/b1-04.cours';
import { COURS_B1_05 } from './b1/b1-05/b1-05.cours';
import { COURS_B1_06 } from './b1/b1-06/b1-06.cours';
import { COURS_B1_07 } from './b1/b1-07/b1-07.cours';
import { COURS_B1_08 } from './b1/b1-08/b1-08.cours';
import { COURS_B1_09 } from './b1/b1-09/b1-09.cours';
import { COURS_B1_10 } from './b1/b1-10/b1-10.cours';
import { COURS_B1_11 } from './b1/b1-11/b1-11.cours';
import { COURS_B1_12 } from './b1/b1-12/b1-12.cours';
import { COURS_B2_01 } from './b2/b2-01/b2-01.cours';
import { COURS_B2_02 } from './b2/b2-02.cours';
import { COURS_B2_03 } from './b2/b2-03.cours';
import { COURS_B2_04 } from './b2/b2-04.cours';
import { COURS_B2_05 } from './b2/b2-05/b2-05.cours';
import { COURS_B2_06 } from './b2/b2-06/b2-06.cours';
import { COURS_B2_07 } from './b2/b2-07/b2-07.cours';
import { COURS_B2_08 } from './b2/b2-08/b2-08.cours';
import { COURS_B2_09 } from './b2/b2-09/b2-09.cours';

export const CONTENUS: AuMoinsUn<ContenuDeCours> = mapperAuMoinsUn(
  [
    COURS_B2_01,
    COURS_B2_02,
    COURS_B2_03,
    COURS_B2_04,
    COURS_B2_05,
    COURS_B2_06,
    COURS_B1_01,
    COURS_B1_02,
    COURS_B1_03,
    COURS_B2_07,
    COURS_B1_04,
    COURS_B1_05,
    COURS_B2_08,
    COURS_B2_09,
    COURS_B1_06,
    COURS_B1_07,
    COURS_B1_08,
    COURS_B1_09,
    COURS_B1_10,
    COURS_B1_11,
    COURS_B1_12,
  ],
  (contenu) => typographierEnProfondeur(contenu),
);
