import { Heading, ListLink, Text } from '@pzh-ui/components'
import { ArrowUpRightFromSquare } from '@pzh-ui/icons'

import { Helmet } from 'react-helmet-async'
import { Link } from 'react-router-dom'

import {
    useProgrammaAlgemeenListValidLineages,
    useVerplichtProgrammaListValidLineages,
} from '@/api/fetchers'
import Breadcrumbs from '@/components/Breadcrumbs'
import { Container } from '@/components/Container'
import { LoaderSpinner } from '@/components/Loader'
import PageHero from '@/components/PageHero'
import modelProgrammaAlgemeen from '@/config/objects/programmaAlgemeen'
import modelVerplichtProgramma from '@/config/objects/verplichtProgramma'
import { measuresOverview } from '@/constants/measures'
import imgEnvironmentProgram from '@/images/environment-program.webp'

const META = {
    title: 'Omgevingsprogramma',
    description:
        'In het Omgevingsprogramma staat beschreven welke maatregelen de provincie treft om de visie waar te maken. Het Omgevingsprogramma geeft bijvoorbeeld aan voor welke initiatieven subsidies worden verleend en aan welke provinciale wegen wordt gewerkt. Het Omgevingsprogramma is een overzicht van alle maatregelen inclusief de onderliggende activiteiten.',
    externalUrls: [
        {
            title: 'Lokale wet en regelgeving',
            url: 'https://lokaleregelgeving.overheid.nl/CVDR719187',
        },
        {
            title: 'Regels op de kaart',
            url: 'https://omgevingswet.overheid.nl/regels-op-de-kaart/documenten/_akn_nl_act_pv28_2024_programma_1/overzicht',
        },
    ],
}

function EnvironmentProgram() {
    const {
        data: dataProgrammaAlgemeen,
        isFetching: isFetchingProgrammaAlgemeen,
    } = useProgrammaAlgemeenListValidLineages(
        { limit: 100 },
        {
            query: {
                select: data =>
                    data.results.map(item => ({
                        text: item.Title,
                        to: `${modelProgrammaAlgemeen.defaults.plural}/${item.UUID}`,
                    })),
            },
        }
    )

    const {
        data: dataVerplichtProgramma,
        isFetching: isFetchingVerplichtProgramma,
    } = useVerplichtProgrammaListValidLineages(
        { limit: 100 },
        {
            query: {
                select: data =>
                    data.results.map(item => ({
                        text: item.Title,
                        to: `${modelVerplichtProgramma.defaults.plural}/${item.UUID}`,
                    })),
            },
        }
    )

    const breadcrumbPaths = [
        { name: 'Home', to: '/' },
        { name: 'Omgevingsprogramma' },
    ]

    return (
        <>
            <Helmet title={META.title}>
                <meta name="description" content={META.description} />
                <meta name="og:description" content={META.description} />
            </Helmet>

            <PageHero image={imgEnvironmentProgram} />

            <Container className="overflow-hidden pb-20">
                <div className="col-span-6 mb-10">
                    <Breadcrumbs items={breadcrumbPaths} className="mt-6" />
                </div>

                <div className="col-span-6 lg:col-span-4">
                    <Heading level="1" size="xxl">
                        Omgevingsprogramma
                    </Heading>
                    <Text size="l" className="mt-3">
                        In het Omgevingsprogramma staat beschreven welke
                        maatregelen de provincie treft om de visie waar te
                        maken. Het Omgevingsprogramma geeft bijvoorbeeld aan
                        voor welke initiatieven subsidies worden verleend en aan
                        welke provinciale wegen wordt gewerkt. Het
                        Omgevingsprogramma is een overzicht van alle maatregelen
                        inclusief de onderliggende activiteiten.
                    </Text>
                </div>
                <div className="col-span-6 mt-8 lg:col-span-2 lg:mt-0">
                    <div className="bg-pzh-gray-200 p-6">
                        <Text
                            bold
                            size="l"
                            color="text-pzh-blue-500"
                            className="mb-2 leading-none">
                            Het omgevingsprogramma op
                        </Text>
                        <div className="flex flex-col">
                            {META.externalUrls.map(link => (
                                <ListLink
                                    key={link.url}
                                    href={link.url}
                                    target="_blank"
                                    rel="noreferrer noopener">
                                    {link.title}
                                    <ArrowUpRightFromSquare
                                        className="ml-2"
                                        aria-label="opent een nieuwe browsertab"
                                    />
                                </ListLink>
                            ))}
                        </div>
                    </div>
                </div>

                <div className="col-span-6">
                    {!isFetchingProgrammaAlgemeen &&
                        !!dataProgrammaAlgemeen?.length && (
                            <>
                                <Heading level="2" className="mt-8">
                                    Inleidende hoofdstukken
                                </Heading>

                                <div className="mt-3 flex flex-col gap-1">
                                    {isFetchingProgrammaAlgemeen ? (
                                        <LoaderSpinner />
                                    ) : (
                                        <ul className="flex flex-col">
                                            {dataProgrammaAlgemeen?.map(
                                                item => (
                                                    <ListLink
                                                        key={item.to}
                                                        asChild>
                                                        <li>
                                                            <Link to={item.to}>
                                                                {item.text}
                                                            </Link>
                                                        </li>
                                                    </ListLink>
                                                )
                                            )}
                                        </ul>
                                    )}
                                </div>
                            </>
                        )}

                    {!isFetchingVerplichtProgramma &&
                        !!dataVerplichtProgramma?.length && (
                            <>
                                <Heading level="2" className="mt-8">
                                    Verplichte programma’s
                                </Heading>

                                <div className="mt-3 flex flex-col gap-1">
                                    {isFetchingVerplichtProgramma ? (
                                        <LoaderSpinner />
                                    ) : (
                                        <ul className="flex flex-col">
                                            {dataVerplichtProgramma?.map(
                                                item => (
                                                    <ListLink
                                                        key={item.to}
                                                        asChild>
                                                        <li>
                                                            <Link to={item.to}>
                                                                {item.text}
                                                            </Link>
                                                        </li>
                                                    </ListLink>
                                                )
                                            )}
                                        </ul>
                                    )}
                                </div>
                            </>
                        )}

                    <Heading level="2" className="mt-8">
                        Thematische programma’s
                    </Heading>
                    <Text className="mt-3">
                        De provincie heeft een aantal beleidsdoelen
                        geformuleerd. Deze beleidsdoelen zijn direct de thema’s
                        voor de thematische programma’s. Een overzicht van alle
                        beleidsdoelen vindt u hier.
                    </Text>
                    <Link
                        className="mt-3 block text-pzh-green-500 underline hover:text-pzh-green-900"
                        to="/omgevingsprogramma/thematische-programmas">
                        Bekijk de thematische programma’s
                    </Link>
                    <Heading level="2" className="mt-8">
                        Gebiedsprogramma’s
                    </Heading>
                    <Text className="mt-3">
                        Maatregelen worden vaak genomen voor een specifieke
                        regio of een gebied. Hierdoor is het mogelijk om een
                        gebiedsprogramma op te stellen. Een lijstje van deze
                        gebieden (welke soms overlappen) is hieronder te vinden.
                    </Text>
                    <Link
                        className="mt-3 block text-pzh-green-500 underline hover:text-pzh-green-900"
                        to="/omgevingsprogramma/gebiedsprogrammas">
                        Bekijk de gebiedsprogramma’s
                    </Link>
                    <Heading level="2" className="mt-8">
                        {measuresOverview.name}
                    </Heading>
                    <Text className="mt-3">{measuresOverview.description}</Text>
                    <Link
                        className="mt-3 block text-pzh-green-500 underline hover:text-pzh-green-900"
                        to={measuresOverview.to}>
                        Bekijk de beleidsuitwerkingen en maatregelen
                    </Link>
                </div>
            </Container>
        </>
    )
}

export default EnvironmentProgram
