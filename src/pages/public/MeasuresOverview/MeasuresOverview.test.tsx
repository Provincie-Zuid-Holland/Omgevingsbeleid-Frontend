import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { fireEvent, render, screen } from '@testing-library/react'
import { BrowserRouter, Route, Routes } from 'react-router-dom'

import {
    getObjectsDoListAllLatestMockHandler,
    getSearchGetSearchMockHandler,
} from '@/api/fetchers.msw'
import { server } from '@/mocks/server'

import SearchResults from '../SearchResults'
import MeasuresOverview from './MeasuresOverview'

vi.unmock('react-router-dom')
beforeEach(() => {
    vi.stubGlobal(
        'ResizeObserver',
        class {
            observe = vi.fn()
            unobserve = vi.fn()
            disconnect = vi.fn()
        }
    )
})

afterEach(() => {
    window.history.replaceState(null, '', '/')
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
})

function setup(path = '/') {
    const requests: URLSearchParams[] = []
    const items = [
        {
            Object_Type: 'beleidsuitwerking',
            ObjectStatics: {},
            Model: { Title: '1 Natuur', UUID: 'a' },
        },
        ...Array.from({ length: 50 }, (_, i) => ({
            Object_Type: 'maatregel',
            ObjectStatics: {},
            Model: { Title: `${i + 2} Water`, UUID: String(i + 2) },
        })),
    ]
    server.use(
        getObjectsDoListAllLatestMockHandler(({ request }) => {
            const params = new URL(request.url).searchParams
            requests.push(params)
            const offset = Number(params.get('offset'))
            return {
                total: items.length,
                results: items.slice(
                    offset,
                    offset + Number(params.get('limit'))
                ),
            }
        })
    )
    window.history.replaceState(null, '', path)
    render(
        <BrowserRouter>
            <QueryClientProvider client={new QueryClient()}>
                <Routes>
                    <Route path="/" element={<MeasuresOverview />} />
                    <Route path="/zoekresultaten" element={<SearchResults />} />
                </Routes>
            </QueryClientProvider>
        </BrowserRouter>
    )
    return requests
}

it('sorts both types together and links to the type-specific detail routes', async () => {
    const requests = setup()
    await screen.findByText('De 51 beleidsuitwerkingen en maatregelen')
    expect(
        screen.getByRole('heading', {
            level: 1,
            name: 'Beleidsuitwerkingen en Maatregelen',
        })
    ).toBeTruthy()
    expect(requests).toHaveLength(1)
    expect(requests[0].getAll('object_types')).toEqual([
        'maatregel',
        'beleidsuitwerking',
    ])
    expect(requests[0].get('limit')).toBe('50')
    expect(requests[0].get('offset')).toBe('0')
    expect(requests[0].get('sort_column')).toBe('Title')
    expect(requests[0].get('sort_order')).toBe('ASC')
    const links = screen
        .getAllByRole('link')
        .filter(
            link =>
                link.textContent?.includes('Water') ||
                link.textContent?.includes('Natuur')
        )
    expect(links).toHaveLength(50)
    expect(links[0].getAttribute('href')).toBe(
        '/omgevingsprogramma/beleidsuitwerkingen/a'
    )
    expect(links[1].getAttribute('href')).toBe(
        '/omgevingsprogramma/maatregelen/2'
    )
    expect(screen.getByText('beleidsuitwerking')).toBeTruthy()
    expect(screen.getAllByText('maatregel')).toHaveLength(49)
})

it('opens search with both types selected and resets pagination', async () => {
    server.use(getSearchGetSearchMockHandler({ results: [], total: 0 }))
    const requests = setup('/?page=2&filter=ambitie')
    await screen.findByText('51 Water')
    expect(requests).toHaveLength(1)
    expect(requests[0].get('limit')).toBe('50')
    expect(requests[0].get('offset')).toBe('50')
    fireEvent.change(
        screen.getByPlaceholderText(
            'Zoek in beleidsuitwerkingen en maatregelen'
        ),
        { target: { value: 'Water & natuur' } }
    )
    fireEvent.click(screen.getByRole('button', { name: 'Zoeken' }))
    await screen.findByRole('heading', { name: 'Zoeken' })
    expect(window.location.pathname).toBe('/zoekresultaten')
    const params = new URLSearchParams(window.location.search)
    expect(params.get('query')).toBe('Water & natuur')
    expect(params.has('page')).toBe(false)
    expect(
        screen
            .getAllByRole('checkbox', { checked: true })
            .map(input => input.getAttribute('value'))
            .sort()
    ).toEqual(['beleidsuitwerking', 'maatregel'])
})
