export interface EvalFeedback {
  result: 'correct' | 'almost' | 'incorrect';
  score: number;
  missingElements: string[];
  extraElements: string[];
  syntaxError?: string;
  details: string[];
}

function normalize(str: string): string {
  return str.toLowerCase().trim().replace(/\s+/g, ' ');
}

function normalizeColor(color: string): string {
  const c = normalize(color).replace(/["']/g, '');
  if (c === '#fff') return '#ffffff';
  if (c === '#000') return '#000000';
  return c;
}

function parseSvgDoc(svgString: string): { doc: Document | null; error: string | null } {
  if (typeof window === 'undefined') {
    return { doc: null, error: null };
  }

  // Ensure svg wrapping if not provided
  let cleanStr = svgString.trim();
  if (!cleanStr.toLowerCase().includes('<svg')) {
    cleanStr = `<svg xmlns="http://www.w3.org/2000/svg">${cleanStr}</svg>`;
  }

  try {
    const parser = new DOMParser();
    const doc = parser.parseFromString(cleanStr, 'image/svg+xml');
    const parserError = doc.querySelector('parsererror');
    if (parserError) {
      return { doc: null, error: parserError.textContent || 'XML parsing error' };
    }
    return { doc, error: null };
  } catch (e: any) {
    return { doc: null, error: e?.message || 'Parse error' };
  }
}

export function evaluateSvg(
  studentSvg: string,
  expectedSvgOrSolution: string,
  exerciseType: string = 'write',
  lang: 'ca' | 'es' = 'ca'
): EvalFeedback {
  const feedback: EvalFeedback = {
    result: 'incorrect',
    score: 0,
    missingElements: [],
    extraElements: [],
    details: [],
  };

  if (!studentSvg.trim()) {
    feedback.details.push(lang === 'ca' ? 'L\'editor és buit.' : 'El editor está vacío.');
    return feedback;
  }

  const { doc: studentDoc, error: studentError } = parseSvgDoc(studentSvg);
  if (studentError || !studentDoc) {
    feedback.syntaxError =
      lang === 'ca'
        ? 'Error sintàctic XML: Assegura\'t de tancar totes les etiquetes i posar els valors dels atributs entre cometes.'
        : 'Error sintáctico XML: Asegúrate de cerrar todas las etiquetas y poner los valores de atributos entre comillas.';
    feedback.missingElements.push(feedback.syntaxError);
    return feedback;
  }

  const { doc: expectedDoc } = parseSvgDoc(expectedSvgOrSolution);
  if (!expectedDoc) {
    // Fallback if expected doc could not be parsed
    feedback.result = 'correct';
    feedback.score = 100;
    return feedback;
  }

  let totalChecks = 0;
  let passedChecks = 0;

  // 1. Check Root SVG attributes if expected specifies width / height / viewBox
  const expectedSvgEl = expectedDoc.querySelector('svg');
  const studentSvgEl = studentDoc.querySelector('svg');

  if (expectedSvgEl && studentSvgEl) {
    ['viewBox', 'width', 'height'].forEach((attr) => {
      const expVal = expectedSvgEl.getAttribute(attr);
      if (expVal) {
        totalChecks++;
        const studVal = studentSvgEl.getAttribute(attr);
        if (studVal && normalize(studVal) === normalize(expVal)) {
          passedChecks++;
        } else if (!studVal) {
          feedback.missingElements.push(
            lang === 'ca' ? `Atribut <svg ${attr}="${expVal}">` : `Atributo <svg ${attr}="${expVal}">`
          );
        } else {
          feedback.missingElements.push(
            lang === 'ca'
              ? `Atribut ${attr}: s'esperava "${expVal}" i tens "${studVal}"`
              : `Atributo ${attr}: se esperaba "${expVal}" y tienes "${studVal}"`
          );
        }
      }
    });
  }

  // 2. Elements comparison
  const tagList = [
    'rect',
    'circle',
    'ellipse',
    'line',
    'polyline',
    'polygon',
    'path',
    'text',
    'tspan',
    'g',
    'defs',
    'use',
    'linearGradient',
    'radialGradient',
    'stop',
    'clipPath',
    'mask',
    'animate',
    'animateTransform',
  ];

  tagList.forEach((tag) => {
    const expElements = Array.from(expectedDoc.querySelectorAll(tag));
    const studElements = Array.from(studentDoc.querySelectorAll(tag));

    if (expElements.length > 0) {
      totalChecks++;
      if (studElements.length >= expElements.length) {
        passedChecks++;
      } else {
        feedback.missingElements.push(
          lang === 'ca'
            ? `Element <${tag}> (trobat ${studElements.length}, esperat ${expElements.length})`
            : `Elemento <${tag}> (encontrado ${studElements.length}, esperado ${expElements.length})`
        );
      }

      // Check essential attributes on the elements
      expElements.forEach((expEl, idx) => {
        const studEl = studElements[idx];
        if (!studEl) return;

        const attrsToCheck = [
          'x', 'y', 'width', 'height', 'rx', 'ry',
          'cx', 'cy', 'r',
          'x1', 'y1', 'x2', 'y2',
          'points', 'd',
          'fill', 'stroke', 'stroke-width', 'stroke-dasharray', 'fill-opacity',
          'text-anchor', 'font-size', 'font-weight', 'transform', 'href', 'xlink:href', 'clip-path',
          'stroke-linecap', 'stroke-linejoin', 'opacity', 'stroke-opacity', 'mask',
          'offset', 'stop-color', 'stop-opacity', 'attributeName', 'from', 'to', 'dur', 'values', 'repeatCount'
        ];

        attrsToCheck.forEach((attr) => {
          const expAttr = expEl.getAttribute(attr);
          if (expAttr !== null) {
            totalChecks++;
            const studAttr = studEl.getAttribute(attr);
            if (studAttr !== null && normalizeColor(studAttr) === normalizeColor(expAttr)) {
              passedChecks++;
            } else if (studAttr === null) {
              feedback.missingElements.push(
                lang === 'ca'
                  ? `A <${tag}>: manca atribut ${attr}="${expAttr}"`
                  : `En <${tag}>: falta atributo ${attr}="${expAttr}"`
              );
            } else {
              // Partial tolerance for numeric path/points whitespace differences
              const normExp = normalize(expAttr).replace(/,/g, ' ');
              const normStud = normalize(studAttr).replace(/,/g, ' ');
              if (normExp === normStud) {
                passedChecks++;
              } else {
                feedback.missingElements.push(
                  lang === 'ca'
                    ? `A <${tag}>: atribut ${attr} incorrecte`
                    : `En <${tag}>: atributo ${attr} incorrecto`
                );
              }
            }
          }
        });

        // If tag is text or tspan, check textContent
        if (tag === 'text' || tag === 'tspan') {
          const expText = expEl.textContent?.trim() || '';
          if (expText) {
            totalChecks++;
            const studText = studEl.textContent?.trim() || '';
            if (normalize(studText) === normalize(expText)) {
              passedChecks++;
            } else {
              feedback.missingElements.push(
                lang === 'ca'
                  ? `Contingut de text: s'esperava "${expText}"`
                  : `Contenido de texto: se esperaba "${expText}"`
              );
            }
          }
        }
      });
    }
  });

  if (totalChecks === 0) {
    // If no specific tags matched, compare raw sanitized code
    totalChecks = 1;
    if (normalize(studentSvg).length > 10) {
      passedChecks = 1;
    }
  }

  feedback.score = Math.round((passedChecks / totalChecks) * 100);

  // Only a complete match counts as correct (a single missing attribute used to be enough to pass)
  if (passedChecks === totalChecks) {
    feedback.result = 'correct';
    feedback.score = 100;
  } else if (feedback.score >= 60) {
    feedback.result = 'almost';
  } else {
    feedback.result = 'incorrect';
  }

  return feedback;
}
