import React, { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Layout, Button, Card, Col, Input, Row, Space, Spin, Tag, Typography, message } from 'antd';
import {
  ArrowLeftOutlined,
  DeleteOutlined,
  SearchOutlined,
  SyncOutlined,
} from '@ant-design/icons';
import AMAKAAPI from '../services/api';
import {
  addToWatchlist,
  getWatchlist,
  removeFromWatchlist,
} from '../services/watchlist';
import { supabaseConfigured } from '../lib/supabase';

const { Header, Content } = Layout;
const { Title, Text } = Typography;

function Watchlist() {
  const navigate = useNavigate();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [traktUser, setTraktUser] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getWatchlist();
      setItems(data || []);
    } catch (error) {
      console.error('Failed to load watchlist:', error);
      message.error('Could not load your watchlist.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleSync = async () => {
    if (!traktUser.trim()) {
      message.warning('Enter your Trakt username first.');
      return;
    }
    setSyncing(true);
    try {
      const remote = await AMAKAAPI.getTraktWatchlist(traktUser.trim());
      if (remote.length === 0) {
        message.info('No Trakt watchlist items found for that username (or the list is private).');
        return;
      }

      let added = 0;
      for (const item of remote) {
        const exists = items.some(
          i => i.title === item.title && String(i.year || '') === String(item.year || '')
        );
        if (!exists) {
          await addToWatchlistLocal(item);
          added += 1;
        }
      }
      await load();
      message.success(`Synced ${added} new item${added === 1 ? '' : 's'} from @${traktUser.trim()}'s Trakt watchlist.`);
    } catch (error) {
      console.error('Trakt sync failed:', error);
      message.error('Trakt sync failed. Please try again.');
    } finally {
      setSyncing(false);
    }
  };

  const addToWatchlistLocal = async (item) => {
    await addToWatchlist({
      title: item.title,
      year: item.year,
      type: item.type,
      poster: item.poster,
      tmdbId: item.tmdbId,
      imdbId: item.imdbId,
      traktSlug: item.traktSlug,
    });
  };

  const handleRemove = async (item) => {
    try {
      await removeFromWatchlist(item.title, String(item.year || ''));
      setItems(prev => prev.filter(i => !(i.title === item.title && String(i.year || '') === String(item.year || ''))));
      message.success(`Removed \"${item.title}\"`);
    } catch (error) {
      console.error('Remove failed:', error);
      message.error('Could not remove this item.');
    }
  };

  const filtered = searchTerm.trim()
    ? items.filter(i => i.title.toLowerCase().includes(searchTerm.trim().toLowerCase()))
    : items;

  return (
    <Layout className="movie-layout">
      <Header className="movie-header">
        <div className="movie-header-content">
          <Button type="text" icon={<ArrowLeftOutlined />} onClick={() => navigate('/')} className="back-btn">
            Back
          </Button>
          <Title level={3} className="movie-header-title">My Watchlist</Title>
        </div>
      </Header>

      <Content className="movie-content" style={{ padding: 24 }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginBottom: 24, alignItems: 'center' }}>
          <Input
            placeholder="Trakt username (public lists only)"
            prefix={<SyncOutlined />}
            value={traktUser}
            onChange={e => setTraktUser(e.target.value)}
            style={{ maxWidth: 320 }}
            onPressEnter={handleSync}
          />
          <Button type="primary" icon={<SyncOutlined />} loading={syncing} onClick={handleSync}>
            Sync Trakt Watchlist
          </Button>
          <Input
            placeholder="Filter by title"
            prefix={<SearchOutlined />}
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            style={{ maxWidth: 240, marginLeft: 'auto' }}
            allowClear
          />
        </div>

        {!supabaseConfigured && (
          <Text type="warning" style={{ display: 'block', marginBottom: 16 }}>
            Cloud sync is not configured in this environment — your watchlist is saved on this device only.
          </Text>
        )}

        {loading ? (
          <div className="loading-container">
            <Spin size="large" />
            <Text style={{ color: 'white', marginTop: 16 }}>Loading watchlist...</Text>
          </div>
        ) : filtered.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '60px 0' }}>
            <Title level={4} style={{ color: 'white' }}>
              {searchTerm ? 'No matches in your watchlist.' : 'Your watchlist is empty.'}
            </Title>
            <Text style={{ color: 'rgba(255,255,255,0.65)' }}>
              Browse movies and use “Add to Watchlist” to save them here.
            </Text>
          </div>
        ) : (
          <Row gutter={[20, 24]}>
            {filtered.map(item => (
              <Col xs={12} sm={8} md={6} lg={4} key={`${item.title}-${item.year || ''}`}>
                <Card
                  hoverable
                  className="movie-card"
                  cover={
                    <div className="card-cover">
                      <img alt={item.title} src={item.poster || 'https://image.tmdb.org/t/p/w500/default.jpg'} />
                      {item.type === 'series' && <div className="card-type">Series</div>}
                    </div>
                  }
                >
                  <div className="card-content">
                    <Title level={5} className="movie-title">
                      <Link to={`/movie/${item.tmdb_id || item.id}`}>{item.title}</Link>
                    </Title>
                    <div className="movie-meta">
                      <Space>
                        <Text className="movie-year">{item.year}</Text>
                        <Tag>{item.type === 'series' ? 'Series' : 'Movie'}</Tag>
                      </Space>
                    </div>
                    <Button
                      type="text"
                      danger
                      size="small"
                      icon={<DeleteOutlined />}
                      onClick={() => handleRemove(item)}
                      style={{ marginTop: 8 }}
                    >
                      Remove
                    </Button>
                  </div>
                </Card>
              </Col>
            ))}
          </Row>
        )}
      </Content>
    </Layout>
  );
}

export default Watchlist;
