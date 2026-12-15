import { Heading, Text } from '@pzh-ui/components'

import { Helmet } from 'react-helmet-async'
import { useSearchParams } from 'react-router-dom'

import Breadcrumbs from '@/components/Breadcrumbs'
import { Container } from '@/components/Container'
import ObjectList from '@/components/ObjectList'
import SearchBar from '@/components/SearchBar'
import { measuresOverview } from '@/constants/measures'
import useMeasures from '@/hooks/useMeasures'

const PAGE_SIZE = 50

export default function MeasuresOverview() {
    const [params, setParams] = useSearchParams()
    const page = Math.max(
        1,
        Number.parseInt(params.get('page') ?? '1', 10) || 1
    )
    const { data, isLoading, isError } = useMeasures(page, PAGE_SIZE)
    const description = measuresOverview.description
    return (
        <>
            <Helmet title={measuresOverview.name}>
                <meta name="description" content={description} />
                <meta name="og:description" content={description} />
            </Helmet>
            <Container className="pt-4 pb-16">
                <div className="col-span-6 mb-8">
                    <Breadcrumbs
                        items={[
                            { name: 'Omgevingsbeleid', to: '/' },
                            {
                                name: 'Omgevingsprogramma',
                                to: '/omgevingsprogramma',
                            },
                            { name: measuresOverview.name },
                        ]}
                    />
                </div>
                <div className="col-span-6 xl:col-span-4 xl:col-start-2">
                    <Heading level="1" size="xxl">
                        {measuresOverview.name}
                    </Heading>
                    <Text className="mt-3 md:mt-4">{description}</Text>
                    <div className="mt-8">
                        {isError ? (
                            <p role="alert">
                                Het laden van de beleidsuitwerkingen en
                                maatregelen is mislukt.
                            </p>
                        ) : (
                            <ObjectList
                                objectType={measuresOverview.name.toLowerCase()}
                                objectSlug={measuresOverview.to.slice(1)}
                                isLoading={isLoading}
                                data={data?.results}
                                total={data?.total}
                                limit={PAGE_SIZE}
                                currPage={page}
                                onPageChange={value => {
                                    params.set('page', String(value))
                                    setParams(params)
                                }}>
                                <div className="my-4">
                                    <SearchBar
                                        placeholder="Zoek in beleidsuitwerkingen en maatregelen"
                                        filter={measuresOverview.objectTypes.join(
                                            ','
                                        )}
                                    />
                                </div>
                            </ObjectList>
                        )}
                    </div>
                </div>
            </Container>
        </>
    )
}
