<script lang="ts">
import type { PropType } from 'vue';
import { defineComponent } from 'vue';
import type { Variant } from '../../domains';

type Publication = NonNullable<Variant['publications']>[number];

function publicationOf(item: Publication) {
    const id = String(item.extId?.value ?? item.id ?? '');
    const pubmed = /^\d+$/.test(id) && (!item.extId?.system || item.extId.system.includes('pubmed'));

    return {
        text: pubmed ? `PMID ${id}` : id || item.type || '',
        url: pubmed ? `https://pubmed.ncbi.nlm.nih.gov/${id}/` : undefined,
    };
}

export default defineComponent({
    props: {
        entity: {
            type: Object as PropType<Variant>,
            required: true,
        },
    },
    setup() {
        return { publicationOf };
    },
});
</script>
<template>
    <div class="entity-card w-full">
        <div class="mt-2 flex flex-col">
            <div class="flex justify-between mb-2 flex-col">
                <div>
                    <strong>Gene</strong>
                    <template
                        v-for="(item, idx) in entity.genes"
                        :key="item.code"
                    >
                        {{ idx > 0 ? ', ' : '' }} {{ item.display }}
                    </template>
                </div>

                <div
                    v-if="entity.cDNAChange"
                    class="flex grow items-center flex-row"
                >
                    <div>
                        <strong>
                            kodierende DNA-Änderung
                        </strong>
                    </div>
                    <div class="ms-1">
                        <small>{{ entity.cDNAChange.code }}</small>
                    </div>
                </div>
                <div
                    v-if="entity.gDNAChange"
                    class="flex grow items-center flex-row"
                >
                    <div>
                        <strong>genomische DNA-Änderung</strong>
                    </div>
                    <div class="ms-1">
                        <small>{{ entity.gDNAChange.code }}</small>
                    </div>
                </div>
                <div
                    v-if="entity.proteinChange"
                    class="flex grow items-center flex-row"
                >
                    <div>
                        <strong>Proteinänderung</strong>
                    </div>
                    <div class="ms-1">
                        <small>{{ entity.proteinChange.code }}</small>
                    </div>
                </div>
                <div v-if="entity.acmgClass">
                    <strong>ACMG-Klasse</strong> {{ entity.acmgClass.display }}
                </div>
                <div v-if="entity.acmgCriteria">
                    <strong>ACMG-Kriterium</strong>
                    <template
                        v-for="(item, idx) in entity.acmgCriteria"
                        :key="item.code"
                    >
                        {{ idx > 0 ? ', ' : '' }} {{ item.display }}
                    </template>
                </div>
                <div v-if="entity.zygosity">
                    <strong>Zygotie</strong> {{ entity.zygosity.display }}
                </div>
                <div v-if="entity.segregationAnalysis">
                    <strong>Segregationsanalyse</strong> {{ entity.segregationAnalysis.display }}
                </div>
                <div v-if="entity.modeOfInheritance">
                    <strong>Vererbungsmodus</strong> {{ entity.modeOfInheritance.display }}
                </div>
                <div v-if="entity.significance">
                    <strong>Signifikanz</strong> {{ entity.significance.display }}
                </div>
                <div v-if="entity.clinVarID">
                    <strong>ClinVar Zugangsnummer</strong>
                    <template
                        v-for="(item, idx) in entity.clinVarID"
                        :key="item"
                    >
                        {{ idx > 0 ? ', ' : '' }} {{ item }}
                    </template>
                </div>

                <div v-if="entity.publications">
                    <strong>Publikationen</strong>

                    <template
                        v-for="(item, idx) in entity.publications"
                        :key="idx"
                    >
                        {{ idx > 0 ? ', ' : ' ' }}<a
                            v-if="publicationOf(item).url"
                            :href="publicationOf(item).url"
                            target="_blank"
                            rel="noopener noreferrer"
                        >{{ publicationOf(item).text }}</a><template v-else>
                            {{ publicationOf(item).text }}
                        </template>
                    </template>
                </div>

                <slot :entity="entity" />
            </div>
        </div>
    </div>
</template>
