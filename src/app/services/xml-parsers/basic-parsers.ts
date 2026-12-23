import { AttributesMap } from 'ng-dynamic-component';
import { ParserRegister, xmlParser } from '.';
import {
    Addition, Analogue, Anchor, Attributes, Cb, Damage, Deletion, Gap, GenericElement, Lb, Milestone, Note, NoteClass, NoteLayout,
    Paragraph, PlacementType, Ptr, QuoteEntry, Space, Span, SpanGrp, Subst, Supplied, Term, Text, Verse, VersesGroup, Word, XMLElement,
} from '../../models/evt-models';
import { getElementsBetweenTreeNode, getXPath, isNestedInElem, xpath } from '../../utils/dom-utils';
import { getExternalElements, isAnalogue, isSource, replaceMultispaces } from '../../utils/xml-utils';
import { createParser, getClass, getNOrDefault, getID, parseChildren, ParseFn, Parser } from './parser-models';
import { AppConfig } from 'src/app/app.config';
import { AnalogueParser } from './analogue-parser';
import { QuoteParser } from './quotes-parser';

export class EmptyParser {
    genericParse: ParseFn;
    constructor(parseFn: ParseFn) { this.genericParse = parseFn; }
}

export class AttrParser extends EmptyParser {
    protected attributeParser = createParser(AttributeParser, this.genericParse);
}

export function queryAndParseElements<T>(xml: XMLElement, name: string) {
    const p = ParserRegister.get(name);

    return Array.from(xml.querySelectorAll<XMLElement>(`:scope > ${name}`)).map((g) => p.parse(g) as unknown as T);
}

export function queryAndParseElement<T>(xml: XMLElement, name: string, allAnnidationLevels?: boolean): T {
    const el = xml.querySelector<XMLElement>(`${allAnnidationLevels ? '' : ':scope > '}${name}`);
    const p = ParserRegister.get(name);

    return el && p.parse(el) as unknown as T;
}

export function parseElement<T>(xml: XMLElement): T {
    const p = ParserRegister.get(xml.tagName);

    return xml && p.parse(xml) as unknown as T;
}

@xmlParser('evt-generic-elem-parser', GenericElemParser)
export class GenericElemParser extends AttrParser implements Parser<XMLElement> {
    parse(xml: XMLElement): GenericElement {
        return {
            type: Object,
            class: getClass(xml),
            content: parseChildren(xml, this.genericParse),
            attributes: this.attributeParser.parse(xml),
            xPath: getXPath(xml)
        };
    }
}

export class GenericParser extends GenericElemParser {
    protected genericElemParser = createParser(GenericElemParser, this.genericParse);
}

export class DisambiguationParser extends GenericElemParser {
    protected elementParser = createParser(GenericElemParser, this.genericParse);
    protected attributeParser = createParser(AttributeParser, this.genericParse);
    protected analogueParser = createParser(AnalogueParser, this.genericParse);
    protected quoteParser = createParser(QuoteParser, this.genericParse);
    protected sourceAttr = AppConfig.evtSettings.edition.externalBibliography.elementAttributesToMatch;
    protected analogueMarkers = AppConfig.evtSettings.edition.analogueMarkers;
}

@xmlParser('evt-attribute-parser', AttributeParser)
export class AttributeParser extends EmptyParser implements Parser<XMLElement> {
    parse(data: HTMLElement): Attributes {
        return Array.from(data.attributes)
            .map(({ name, value }) => ({ [name === 'xml:id' ? 'id' : name.replace(':', '-')]: value }))
            .reduce((x, y) => ({ ...x, ...y }), {});
    }
}

@xmlParser('attribute-map-parser', AttributeMapParser)
export class AttributeMapParser extends EmptyParser implements Parser<XMLElement> {
    parse(xml: XMLElement) {
        const attributes: AttributesMap = {};
        Array.from(xml.attributes).forEach((attr) => {
            attributes[attr.name] = attr.value;
        });

        return attributes;
    }
}

@xmlParser('evt-text-parser', TextParser)
export class TextParser implements Parser<XMLElement> {
    parse(xml: XMLElement): Text {
        return {
            type: Text,
            text: replaceMultispaces(xml.textContent),
            attributes: {},
        } as Text;
    }
}

@xmlParser('p', ParagraphParser)
export class ParagraphParser extends EmptyParser implements Parser<XMLElement> {
    analogueParser = createParser(AnalogueParser, this.genericParse);
    quoteParser = createParser(QuoteParser, this.genericParse);
    sourceAttr = AppConfig.evtSettings.edition.externalBibliography.elementAttributesToMatch;
    analogueMarkers = AppConfig.evtSettings.edition.analogueMarkers;
    source = null;
    analogue = null;

    parse(xml: XMLElement): Paragraph {

        if (isAnalogue(xml, this.analogueMarkers)) {
            this.analogue = this.analogueParser.parse(xml);
         }
        if (isSource(xml, this.sourceAttr)) {
            this.source = this.quoteParser.parse(xml);
        }

        const attributes = ParserRegister.get('evt-attribute-parser').parse(xml) as Attributes;
        const paragraphComponent: Paragraph = {
            type: Paragraph,
            content: parseChildren(xml, this.genericParse),
            attributes,
            n: getNOrDefault(attributes.n),
            source: this.source,
            analogue: this.analogue,
            xPath: getXPath(xml),
        };

        return paragraphComponent;
    }
}

@xmlParser('cb', CBParser)
export class CBParser extends EmptyParser implements Parser<XMLElement> {
    attributeParser = createParser(AttributeParser, this.genericParse);
    parse(xml: XMLElement): Cb {
        const attributes = this.attributeParser.parse(xml);
        const { n } = attributes;

        return {
            id: getID(xml),
            n: getNOrDefault(n),
            type: Cb,
            content: [],
            attributes,
            xPath: getXPath(xml),
        };
    }
}

@xmlParser('lb', LBParser)
export class LBParser extends EmptyParser implements Parser<XMLElement> {
    attributeParser = createParser(AttributeParser, this.genericParse);
    parse(xml: XMLElement): Lb {
        const attributes = this.attributeParser.parse(xml);
        const { n, rend, facs } = attributes;

        return {
            id: getID(xml),
            n: getNOrDefault(n),
            rend,
            facs,
            type: Lb,
            content: [],
            attributes,
            xPath: getXPath(xml),
        };
    }
}

@xmlParser('space', SpaceParser)
export class SpaceParser extends EmptyParser implements Parser<XMLElement> {

    parse(xml: XMLElement): Space {
        const attributes = ParserRegister.get('evt-attribute-parser').parse(xml) as Attributes;
        const spaceComponent: Space = {
            type: Space,
            content: parseChildren(xml, this.genericParse),
            attributes,
            xPath: getXPath(xml),
        };

        return spaceComponent;
    }
}

@xmlParser('note', NoteParser)
export class NoteParser extends EmptyParser implements Parser<XMLElement> {
    attributeParser = createParser(AttributeParser, this.genericParse);
    analogueParser = createParser(AnalogueParser, this.genericParse);
    quoteParser = createParser(QuoteParser, this.genericParse);
    sourceAttr = AppConfig.evtSettings.edition.externalBibliography.elementAttributesToMatch;
    analogueMarkers = AppConfig.evtSettings.edition.analogueMarkers;
    source = null;
    analogue = null;

    parse(xml: XMLElement): Note {
        const noteLayout: NoteLayout = this.isFooterNote(xml) || this.isNamedEntityNote(xml)
            || ['person', 'place', 'app', 'msDesc'].some((v) => isNestedInElem(xml, v))
            ? 'plain-text'
            : 'popover';

        const noteType = !xml.getAttribute('type') && isNestedInElem(xml, 'app')
            ? 'critical'
            : 'comment';


        if (isAnalogue(xml, this.analogueMarkers)) {
            this.analogue = this.analogueParser.parse(xml);
         }
        if (isSource(xml, this.sourceAttr)) {
            this.source = this.quoteParser.parse(xml);
        }

        const attributes = this.attributeParser.parse(xml);
        const noteElement = {
            type: Note,
            class: NoteClass,
            noteType,
            noteLayout,
            exponent: attributes.n,
            path: xpath(xml),
            content: parseChildren(xml, this.genericParse),
            source: this.source,
            analogue: this.analogue,
            attributes,
            xPath: getXPath(xml),
        };

        return noteElement;
    }

    private isFooterNote(xml: XMLElement) { return isNestedInElem(xml, 'div', [{ key: 'type', value: 'footer' }]); }
    private isNamedEntityNote(xml: XMLElement) { return isNestedInElem(xml, 'relation') || isNestedInElem(xml, 'event'); }
}

@xmlParser('ptr', PtrParser)
export class PtrParser extends GenericElemParser implements Parser<XMLElement> {
    noteParser = createParser(NoteParser, this.genericParse);
    elementParser = createParser(GenericElemParser, this.genericParse);
    analogueParser = createParser(AnalogueParser, this.genericParse);
    quoteParser = createParser(QuoteParser, this.genericParse);
    sourceAttr = AppConfig.evtSettings.edition.externalBibliography.biblAttributeToMatch
    ptrAttrs = AppConfig.evtSettings.edition.externalBibliography.elementAttributesToMatch;

    parse(xml: XMLElement): Ptr | QuoteEntry | Analogue {

        if (this.isAnalogue(xml)) {
            return this.analogueParser.parse(xml);
        }

        // note
        if (xml.getAttribute('type') === 'noteAnchor' && xml.getAttribute('target')) {
            const noteId = xml.getAttribute('target').replace('#', '');
            const rootNode = xml.closest('TEI');
            const noteEl = rootNode.querySelector<XMLElement>(`note[*|id="${noteId}"]`);

            return noteEl ? this.noteParser.parse(noteEl) : this.elementParser.parse(xml);
        }

        if (this.isSource(xml)) {
            return this.quoteParser.parse(xml);
        }

        return {
            ...super.parse(xml),
            type: Ptr,
            id: getID(xml),
            target: xml.getAttribute('target'),
            cRef: xml.getAttribute('cRef'),
            ptrType: xml.getAttribute('ptrType'),
            rend: xml.getAttribute('rend'),
        };
    }

    private isAnalogue(xml: XMLElement) {

        return (AppConfig.evtSettings.edition.analogueMarkers.includes(xml.getAttribute('type')))
    };

    private isSource(xml: XMLElement) {

        return ((getExternalElements(xml, this.ptrAttrs, this.sourceAttr, '*')).length !== 0)
    }
}

@xmlParser('l', VerseParser)
export class VerseParser extends EmptyParser implements Parser<XMLElement> {
    attributeParser = createParser(AttributeParser, this.genericParse);
    analogueParser = createParser(AnalogueParser, this.genericParse);
    quoteParser = createParser(QuoteParser, this.genericParse);
    sourceAttr = AppConfig.evtSettings.edition.externalBibliography.elementAttributesToMatch;
    analogueMarkers = AppConfig.evtSettings.edition.analogueMarkers;
    source = null;
    analogue = null;
    parse(xml: XMLElement): Verse {

        if (isAnalogue(xml, this.analogueMarkers)) {
            this.analogue = this.analogueParser.parse(xml);
         }
        if (isSource(xml, this.sourceAttr)) {
            this.source = this.quoteParser.parse(xml);
        }

        const attributes = this.attributeParser.parse(xml);
        const lineComponent: Verse = {
            type: Verse,
            content: parseChildren(xml, this.genericParse),
            attributes,
            n: getNOrDefault(attributes.n),
            source: this.source,
            analogue: this.analogue,
            xPath: getXPath(xml),
            class: getClass(xml),
        };

        return lineComponent;
    }
}

@xmlParser('fw', FrameworkParser)
export class FrameworkParser extends EmptyParser implements Parser<XMLElement> {
    verseParser = createParser(VerseParser, this.genericParse);
    parse(xml: XMLElement): Verse {
        return this.verseParser.parse(xml);
    }
}

@xmlParser('lg', VersesGroupParser)
export class VersesGroupParser extends EmptyParser implements Parser<XMLElement> {
    attributeParser = createParser(AttributeParser, this.genericParse);
    analogueParser = createParser(AnalogueParser, this.genericParse);
    quoteParser = createParser(QuoteParser, this.genericParse);
    sourceAttr = AppConfig.evtSettings.edition.externalBibliography.elementAttributesToMatch;
    analogueMarkers = AppConfig.evtSettings.edition.analogueMarkers;
    source = null;
    analogue = null;
    parse(xml: XMLElement): VersesGroup {

        if (isAnalogue(xml, this.analogueMarkers)) {
            this.analogue = this.analogueParser.parse(xml);
         }
        if (isSource(xml, this.sourceAttr)) {
            this.source = this.quoteParser.parse(xml);
        }

        const attributes = this.attributeParser.parse(xml);
        const lgComponent: VersesGroup = {
            type: VersesGroup,
            class: getClass(xml),
            content: parseChildren(xml, this.genericParse),
            attributes,
            n: getNOrDefault(attributes.n),
            groupType: getNOrDefault(attributes.type),
            source: this.source,
            analogue: this.analogue,
            xPath: getXPath(xml),
        };

        return lgComponent;
    }
}

@xmlParser('supplied', SuppliedParser)
export class SuppliedParser extends EmptyParser implements Parser<XMLElement> {
    attributeParser = createParser(AttributeParser, this.genericParse);
    parse(xml: XMLElement): Supplied {
        const attributes = this.attributeParser.parse(xml);
        const { reason, source, resp } = attributes;

        return {
            type: Supplied,
            reason,
            source,
            resp,
            class: getClass(xml),
            content: parseChildren(xml, this.genericParse),
            attributes,
            xPath: getXPath(xml),
        };
    }
}

@xmlParser('damage', DamageParser)
export class DamageParser extends EmptyParser implements Parser<XMLElement> {
    attributeParser = createParser(AttributeParser, this.genericParse);
    parse(xml: XMLElement): Damage {
        const attributes = this.attributeParser.parse(xml);
        const { agent, group, degree } = attributes;

        return {
            agent,
            group: parseInt(group, 10) ?? undefined,
            degree,
            type: Damage,
            class: getClass(xml),
            content: parseChildren(xml, this.genericParse),
            attributes: this.attributeParser.parse(xml),
            xPath: getXPath(xml),
        };
    }
}

@xmlParser('gap', GapParser)
export class GapParser extends EmptyParser implements Parser<XMLElement> {
    attributeParser = createParser(AttributeParser, this.genericParse);
    parse(xml: XMLElement): Gap {
        const attributes = this.attributeParser.parse(xml);
        const { reason, agent, quantity, unit, extent } = attributes;

        return {
            type: Gap,
            reason,
            agent,
            quantity: quantity ? parseInt(quantity, 10) : undefined,
            unit,
            extent,
            class: getClass(xml),
            content: parseChildren(xml, this.genericParse),
            attributes,
            xPath: getXPath(xml),
        };
    }
}

@xmlParser('add', AdditionParser)
export class AdditionParser extends EmptyParser implements Parser<XMLElement> {
    elementParser = createParser(GenericElemParser, this.genericParse);
    attributeParser = createParser(AttributeParser, this.genericParse);
    parse(xml: XMLElement): Addition {
        return {
            type: Addition,
            place: xml.getAttribute('place') as PlacementType,
            xPath: getXPath(xml),
            content: parseChildren(xml, this.genericParse),
            attributes: this.attributeParser.parse(xml),
            class: getClass(xml),
        };
    }
}

@xmlParser('w', WordParser)
export class WordParser extends EmptyParser implements Parser<XMLElement> {
    attributeParser = createParser(AttributeParser, this.genericParse);
    parse(xml: XMLElement): Word {
        const attributes = this.attributeParser.parse(xml);
        const { lemma } = attributes;

        return {
            type: Word,
            lemma,
            class: getClass(xml),
            content: parseChildren(xml, this.genericParse),
            attributes: this.attributeParser.parse(xml),
            xPath: getXPath(xml),
        };
    }
}

@xmlParser('del', DeletionParser)
export class DeletionParser extends EmptyParser implements Parser<XMLElement> {
    elementParser = createParser(GenericElemParser, this.genericParse);
    attributeParser = createParser(AttributeParser, this.genericParse);
    parse(xml: XMLElement): Deletion {
        return {
            type: Deletion,
            rend: xml.getAttribute('rend'),
            path: xpath(xml),
            xPath: getXPath(xml),
            content: parseChildren(xml, this.genericParse),
            attributes: this.attributeParser.parse(xml),
            class: xml.tagName.toLowerCase(),
        };
    }
}

@xmlParser('term', TermParser)
export class TermParser extends GenericElemParser implements Parser<XMLElement> {
    parse(xml: XMLElement): Term {
        return {
            ...super.parse(xml),
            type: Term,
            id: xml.getAttribute('xml:id'),
            ref: xml.getAttribute('ref'),
            rend: xml.getAttribute('rend'),
        };
    }
}

@xmlParser('milestone', MilestoneParser)
export class MilestoneParser extends GenericElemParser implements Parser<XMLElement> {

    parse(xml: XMLElement): Milestone {

        const endElement = (xml.getAttribute('spanTo')) ? getExternalElements(xml, ['spanTo'], 'xml:id', 'anchor') : [];
        const includedElements = (endElement.length !== 0) ? getElementsBetweenTreeNode(xml, endElement[0]) : [];

        const parsedElements = (includedElements.length !== 0) ?
            includedElements.map((x: XMLElement) => (x.nodeType !== 3 && x.nodeType !== 8) ? super.parse(x) : x) : [];

        return {
            type: Milestone,
            id: xml.getAttribute('xml:id'),
            attributes: this.attributeParser.parse(xml),
            unit: xml.getAttribute('unit'),
            spanText: '',
            spanElements: parsedElements,
            content: parseChildren(xml, this.genericParse),
            xPath: getXPath(xml),
        };
    }
}

@xmlParser('anchor', AnchorParser)
export class AnchorParser extends GenericElemParser implements Parser<XMLElement> {
    attributeParser = createParser(AttributeParser, this.genericParse);
    //todo: check if a span is referring to this element's @xml:id?
    parse(xml: XMLElement): Anchor {

        return {
            type: Anchor,
            id: xml.getAttribute('xml:id'),
            attributes: this.attributeParser.parse(xml),
            content: parseChildren(xml, this.genericParse),
            xPath: getXPath(xml),
        };
    }
}


@xmlParser('spanGrp', SpanParser)
@xmlParser('span', SpanParser)
@xmlParser('addSpan', SpanParser)
@xmlParser('delSpan', SpanParser)
export class SpanParser extends GenericElemParser implements Parser<XMLElement> {
    attributeParser = createParser(AttributeParser, this.genericParse);

    parse(xml: XMLElement): Span|SpanGrp {
        if (xml.tagName === 'spanGrp') {

            return <SpanGrp> {
                type: SpanGrp,
                id: xml.getAttribute('xml:id'),
                attributes: this.attributeParser.parse(xml),
                spans: Array.from(xml.querySelectorAll<XMLElement>('span')).map((x) => <Span>this.parse(x)),
                content: parseChildren(xml, this.genericParse),
            }

        }
        if (xml.tagName === 'span') {
            const endElement = (xml.getAttribute('spanTo')) ? getExternalElements(xml, ['from'], 'xml:id', 'anchor') : [];
            const includedElements = (endElement.length !== 0) ? getElementsBetweenTreeNode(xml, endElement[0]) : [];
            const parsedElements = (includedElements.length !== 0) ?
                includedElements.map((x: XMLElement) => (x.nodeType !== 3 && x.nodeType !== 8) ? super.parse(x) : x) : [];

            return <Span> {
                type: Span,
                id: xml.getAttribute('xml:id'),
                attributes: this.attributeParser.parse(xml),
                from: xml.getAttribute('from'),
                to: xml.getAttribute('to'),
                includedText: '',
                includedElements: parsedElements,
                content: parseChildren(xml, this.genericParse),
            };

        } else if ((xml.tagName === 'addSpan') || (xml.tagName === 'delSpan')) {
            const endElement = (xml.getAttribute('spanTo')) ? getExternalElements(xml, ['spanTo'], 'xml:id', 'anchor') : [];
            const includedElements = (endElement.length !== 0) ? getElementsBetweenTreeNode(xml, endElement[0]) : [];
            const parsedElements = (includedElements.length !== 0) ?
                includedElements.map((x: XMLElement) => (x.nodeType !== 3 && x.nodeType !== 8) ? super.parse(x) : x) : [];

            return <Span> {
                type: Span,
                id: xml.getAttribute('xml:id'),
                attributes: this.attributeParser.parse(xml),
                from: xml.getAttribute('xml:id'),
                to: xml.getAttribute('spanTo'),
                includedText: '',
                includedElements: parsedElements,
                content: parseChildren(xml, this.genericParse),
            };
        }
    }
}

@xmlParser('ref', RefParser)
export class RefParser extends DisambiguationParser implements Parser<XMLElement> {
    parse(xml: XMLElement): Analogue | QuoteEntry | GenericElement {
        if (isAnalogue(xml, this.analogueMarkers)) {
            return this.analogueParser.parse(xml);
        }
        if (isSource(xml, this.sourceAttr)) {
            return this.quoteParser.parse(xml);
        }

        return this.elementParser.parse(xml)
    }
}

@xmlParser('seg', SegParser)
export class SegParser extends DisambiguationParser implements Parser<XMLElement> {
    parse(xml: XMLElement): Analogue | QuoteEntry | GenericElement {
        if (isAnalogue(xml, this.analogueMarkers)) {
            return this.analogueParser.parse(xml);
        }
        if (isSource(xml, this.sourceAttr)) {
            return this.quoteParser.parse(xml);
        }

        return this.elementParser.parse(xml)
    }
}

@xmlParser('div', DivParser)
export class DivParser extends DisambiguationParser implements Parser<XMLElement> {
    parse(xml: XMLElement): Analogue | QuoteEntry | GenericElement {
        if (isAnalogue(xml, this.analogueMarkers)) {
            return this.analogueParser.parse(xml);
        }
        if (isSource(xml, this.sourceAttr)) {
            return this.quoteParser.parse(xml);
        }

        return this.elementParser.parse(xml)
    }
}

@xmlParser('cit', CitParser)
export class CitParser extends DisambiguationParser implements Parser<XMLElement> {
    content = [];
    parse(xml: XMLElement): Analogue | QuoteEntry | GenericElement {
        if (isAnalogue(xml, this.analogueMarkers)) {
            return this.analogueParser.parse(xml);
        }
        if (isSource(xml, this.sourceAttr)) {
            return this.quoteParser.parse(xml);
        }

        const quote = xml.querySelector<XMLElement>('quote');
        if (quote) {
            return this.quoteParser.parse(quote);
        }
    }
}

@xmlParser('subst', SubstParser)
export class SubstParser extends GenericElemParser implements Parser<XMLElement> {
    delParser = createParser(DeletionParser, this.genericParse);

    addParser = createParser(AdditionParser, this.genericParse);

    parse(xml: XMLElement): Subst {
        let parsing : Subst = {
            ...super.parse(xml),
            type: Subst,
            add: this.addParser.parse(xml.getElementsByTagName('add')[0] as XMLElement),
            del: this.delParser.parse(xml.getElementsByTagName('del')[0] as XMLElement)
        }
        
        //parsing.after = parsing.content.filter((el) => (el['type']) && (el['type'] !== Deletion));

        return parsing;
    }


}
