import { Logger, OnModuleDestroy } from '@nestjs/common';
import puppeteer, { Browser } from 'puppeteer';
import { envString } from '../../../config/environnement/env-readers.util';
import { messageDErreur } from '../../domain/errors/message-d-erreur';
import {
  htmlEmis,
  type EscapedHtml,
} from '../../domain/texte/nettoyage/html-escape.util';

const PAGE_MARGINS = {
  top: '28mm',
  bottom: '24mm',
  left: '22mm',
  right: '22mm',
} as const;

// puppeteer : Chromium ne demarre pas dans un conteneur Docker sans ces args.
const CONTAINER_SAFE_CHROMIUM_ARGS = [
  '--no-sandbox',
  '--disable-setuid-sandbox',
  '--disable-dev-shm-usage',
];

const PAGES_SIMULTANEES = 2;

export abstract class ImprimeriePdf implements OnModuleDestroy {
  private readonly logger = new Logger(this.constructor.name);
  #browserPromise: Promise<Browser> | null = null;
  #pagesEnCours = 0;
  readonly #enAttente: (() => void)[] = [];

  protected async imprimer(html: EscapedHtml): Promise<Buffer> {
    const document = htmlEmis(html);
    let pageOuverte = false;
    await this.#prendreSonTour();
    try {
      const browser = await this.#getBrowser();
      const page = await browser.newPage();
      pageOuverte = true;
      try {
        await page.setContent(document, { waitUntil: 'networkidle0' });
        const pdf = await page.pdf({
          format: 'A4',
          printBackground: true,
          margin: PAGE_MARGINS,
          preferCSSPageSize: false,
        });
        return Buffer.from(pdf);
      } finally {
        await page.close();
      }
    } catch (error) {
      if (!pageOuverte) {
        this.#browserPromise = null;
      }
      throw error;
    } finally {
      this.#rendreSonTour();
    }
  }

  #prendreSonTour(): Promise<void> {
    if (this.#pagesEnCours < PAGES_SIMULTANEES) {
      this.#pagesEnCours += 1;
      return Promise.resolve();
    }
    return new Promise((resoudre) => this.#enAttente.push(resoudre));
  }

  #rendreSonTour(): void {
    const suivante = this.#enAttente.shift();
    if (suivante === undefined) {
      this.#pagesEnCours -= 1;
    } else {
      suivante();
    }
  }

  async #getBrowser(): Promise<Browser> {
    if (!this.#browserPromise) {
      this.#browserPromise = puppeteer.launch({
        headless: true,
        executablePath: envString('PUPPETEER_EXECUTABLE_PATH'),
        args: CONTAINER_SAFE_CHROMIUM_ARGS,
      });
    }
    return this.#browserPromise;
  }

  async onModuleDestroy(): Promise<void> {
    if (this.#browserPromise) {
      try {
        const browser = await this.#browserPromise;
        await browser.close();
      } catch (error) {
        this.logger.warn(
          `Echec lors de la fermeture du navigateur Puppeteer: ${messageDErreur(error)}`,
        );
      } finally {
        this.#browserPromise = null;
      }
    }
  }
}
