// Every template module, eagerly, for the gallery's showcase pages.
import * as saasLanding from '../src/templates/saas-landing';
import * as saasDashboard from '../src/templates/saas-dashboard';
import * as aiWorkspace from '../src/templates/ai-workspace';
import * as agency from '../src/templates/agency';
import * as portfolio from '../src/templates/portfolio';
import * as editorial from '../src/templates/editorial';
import * as storefront from '../src/templates/storefront';
import * as bdCod from '../src/templates/bd-cod-storefront';
import * as restaurant from '../src/templates/restaurant';
import * as healthcare from '../src/templates/healthcare';
import * as university from '../src/templates/university';
import * as coaching from '../src/templates/coaching-centre';
import * as ngo from '../src/templates/ngo-donation';
import * as mobile from '../src/templates/mobile-app';
import type { TemplateModule } from '../src/templates/types';

export const TEMPLATE_MODULES: TemplateModule[] = [saasLanding, saasDashboard, aiWorkspace, agency, portfolio, editorial, storefront, bdCod, restaurant, healthcare, university, coaching, ngo, mobile];
