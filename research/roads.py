"""Recreate the Digiroad check and a compact metric closure for the browser.
Requires the files downloaded with download_roads.py. No web traffic here.
All geometry in m in EPSG:3067. Only the derived distance graph is shipped.
"""
from pathlib import Path
import math,sys,collections as co,csv,json
from acquire import D,ROOT
sys.path[:0]=[str(ROOT/'_work/vendor'),str(ROOT/'tests')]
import shapefile
import numpy as np
from scipy.sparse import csr_matrix
from scipy.sparse.csgraph import dijkstra,connected_components
from scipy.spatial import cKDTree
from bridge import run,output
with (ROOT/'examples/28.csv').open(encoding='utf-8-sig',newline='') as f:raw=list(csv.DictReader(f))
rows=sorted(raw,key=lambda v:['swim','gym','home'].index(v['kind']))
xy=np.array([[float(r[k])*1000 for k in ['x','y']]for r in rows])
pop=np.array([int(r['people'])for r in rows])
S=sum(r['kind']=='swim'for r in rows)
V=int((pop==0).sum())
assert S==70 and V==113 and len(raw)==1566
geo={s:run(28,keep=['table','audit'],loop=6,error=.71,sectors=s) for s in (0,1)}
def roadgraph(private):
    nodes={};parts=[];edgeinfo=[];prohib=set();cnt=co.Counter()
    for part in (1,2):
        with shapefile.Reader(str(D/f'{part}-DR_AJONEUVOKOHTAINEN_RAJOITUS_K.shp')) as f:
            prohib.update((r.LINK_ID,r.SEGM_ID) for r in f.iterRecords() if r.KIELL_AJON==12)
    # A path below 30 km can never leave this padded bounding box for a leg <=15 km.
    lo=xy.min(0)-16000;hi=xy.max(0)+16000
    fields=['LINK_ID','SEGM_ID','LINKKITYYP','HALLINN_LK','LINK_TILA']
    box=(*lo,*hi)
    for part in (1,2):
        with shapefile.Reader(str(D/f'{part}-DR_LINKKI_K.shp')) as f:
            for sr in f.iterShapeRecords(fields=fields,bbox=box):
                r=sr.record
                if r.LINK_TILA!=3 or r.LINKKITYYP not in (3,5,8,9,10,11,22):continue
                if not private and r.HALLINN_LK==3:continue
                if (r.LINK_ID,r.SEGM_ID) in prohib:
                    cnt['forbidden']+=1
                    continue
                assert len(sr.shape.parts)==1
                pts=sr.shape.points
                p=nodes.setdefault(pts[0],len(nodes));q=nodes.setdefault(pts[-1],len(nodes))
                partnum=len(edgeinfo);t=0.
                for (ax,ay),(bx,by) in zip(pts,pts[1:]):
                    dx=bx-ax;dy=by-ay;d=math.hypot(dx,dy)
                    if d==0:continue
                    sub=math.ceil(d/30)
                    for j in range(sub):
                        parts.append((ax+j*dx/sub,ay+j*dy/sub,dx/sub,dy/sub,d/sub,partnum,t+j*d/sub))
                    t+=d
                edgeinfo.append((p,q,t))
                cnt[r.LINKKITYYP]+=1
    segs=np.array(parts,dtype='float64');del parts
    starts=segs[:,:2];dirs=segs[:,2:4]
    # The nearest midpoint supplies an upper bound on the distance to the
    # closest line segment. All candidate midpoints are within that +15 m.
    tree=cKDTree(starts+dirs*.5)
    upper=tree.query(xy,k=1)[0]
    anchors=co.defaultdict(list);snap=[]
    for i,pt in enumerate(xy):
        ix=np.array(tree.query_ball_point(pt,upper[i]+15.000001))
        proj=np.clip(((pt-starts[ix])*dirs[ix]).sum(1)/segs[ix,4]**2,0,1)
        dis=np.linalg.norm(starts[ix]+dirs[ix]*proj[:,None]-pt,axis=1)
        j=np.lexsort((ix,dis))[0]
        if i%100==0: # direct full scan within the search envelope
            test=np.flatnonzero((np.abs(starts-pt)<=upper[i]+30.001).all(1))
            q=np.clip(((pt-starts[test])*dirs[test]).sum(1)/segs[test,4]**2,0,1)
            assert abs(np.linalg.norm(starts[test]+dirs[test]*q[:,None]-pt,axis=1).min()-dis[j])<1e-6
        partnum=int(segs[ix[j],5])
        anchors[partnum].append((segs[ix[j],6]+proj[j]*segs[ix[j],4],len(nodes)+i))
        snap.append(dis[j])
    # Intermediate projections get distinct nodes even when coincident.
    # scipy sparse graphs retain explicit zero entries. Parallel edges use min.
    arcs={}
    for idx,(p,q,l) in enumerate(edgeinfo):
        pts=[(0,p)]+sorted(anchors.get(idx,[]))+[(l,q)]
        for (u,s),(v,t) in zip(pts,pts[1:]):
            if s==t:continue
            val=max(0,v-u);k=min(s,t),max(s,t)
            arcs[k]=min(arcs.get(k,np.inf),val)
    U,W=zip(*arcs)
    n=len(nodes)+len(rows)
    g=csr_matrix((list(arcs.values()),(U,W)),(n,n))
    ix=np.arange(len(nodes),n)
    ncc,labels=connected_components(g,directed=False)
    snap=np.array(snap)
    dist=dijkstra(g,directed=False,indices=ix[:V],limit=31000)[:,ix]+snap[:V,None]+snap[None,:]
    check=np.linalg.norm(xy[:V,None]-xy[None,:],axis=2)
    assert (dist>=check-1e-4).all()
    assert np.allclose(dist[:,:V],dist[:,:V].T)
    print('Network',len(nodes),len(arcs),ncc,len(prohib),cnt,flush=True)
    stats=dict(nodes=len(nodes),links=len(edgeinfo),parts=len(arcs),components=ncc,excluded=int(cnt['forbidden']),forbidden_register=len(prohib),connected_sites=int(np.bincount(labels[ix[:V]]).max()))
    return dist,snap,stats
def calc(g,snap,maxlink,store=False):
    d=np.where((snap[None,:]<=maxlink)&(snap[:V,None]<=maxlink),g,np.inf)
    def routes(d):
        score=d[:S,V:,None]+d[:S,S:V,None].transpose(0,2,1)+d[S:V,V:].T[None,:,:]
        return score.min(axis=(0,2)),score.transpose(1,0,2).reshape(len(rows)-V,-1).argmin(axis=1)
    best,opt=routes(d)
    geom=np.linalg.norm(xy[:V,None]-xy[None,:],axis=2)
    direct,pairs=routes(geom)
    p=pop[V:];h=snap[V:]
    assert (best>=direct-1e-4).all()
    labels={v['id']:n for n,v in enumerate(rows[V:])}
    def covered(flag):
        m=np.zeros(len(p),bool)
        for r in geo[flag]['table']['rows']:
            if r[11] in ['One pair','One pair, sectors','Several pairs']:m[labels[r[0]]]=True
        assert p[m].sum()==geo[flag]['audit']['certain']
        return m
    ok=best<=6000+1e-6
    keep=covered(1);weak=covered(0)
    within=direct<=6000.000001
    assert (ok<=within).all() and p[within].sum()==geo[1]['audit']['mid']
    def N(x):return int(p[x].sum())
    trial=np.arange(len(p));ix,jx=np.divmod(pairs,V-S)
    same=d[ix,V+trial]+d[ix,S+jx]+d[S+jx,V+trial]
    result=dict(max_connector_m=maxlink,connected_swim=int((snap[:S]<=maxlink).sum()),connected_gym=int((snap[S:V]<=maxlink).sum()),home_cells_unlinked=int((h>maxlink).sum()),population_unlinked=N(h>maxlink),geometric_mid=N(within),geometric_safe=N(keep),unlinked_safe=N(keep&(h>maxlink)),graph_mid=N(ok),both=N(ok&keep),geometric_safe_basic=N(weak),both_basic=N(ok&weak),percent=round(100*N(ok&keep)/N(keep),3),percent_basic=round(100*N(ok&weak)/N(weak),3),not_established=N(keep&~ok),among_connected=round(100*N(ok&keep)/max(1,N(keep&(h<=maxlink))),3),direct_pair_works=N(same<=6000.000001),improved_by_switch=N(ok&(same>6000.000001)),switch_shorter=N(ok&(best+1e-5<same)),quantiles_m=[round(x,3)for x in np.quantile(h,[.5,.9,.95,.99])])
    if store:
        path=ROOT/'examples/28-network.csv'
        with path.open('w',encoding='utf8',newline='') as f:
            w=csv.writer(f,lineterminator='\n');w.writerow(['id','x','y','people','kind','from','to','length'])
            for r in raw:w.writerow([*r.values(),'','',''])
            k=0
            for i in range(V):
                for j in range(S if i<S else V,len(rows)):
                    if i>=j or d[i,j]>15000:continue
                    k+=1
                    w.writerow(['edge'+str(k),0,0,0,'link',rows[i]['id'],rows[j]['id'],round(d[i,j]/1000,8)])
            result['arcs']=k
        with (ROOT/'tests/results/network28.csv').open('w',encoding='utf8',newline='') as f:
            w=csv.writer(f,lineterminator='\n')
            w.writerow(['id','people','connector_m','geometry_km','geometry_safe','network_km_up_to_30','within6','same_pair6','swim','gym'])
            for i,x in enumerate(best):
                w.writerow([rows[V+i]['id'],p[i],round(h[i],4),round(direct[i]/1000,6),int(keep[i]),round(x/1000,6)if x<=30000 else '',int(ok[i]),int(same[i]<=6000.000001),rows[opt[i]//(V-S)]['id']if ok[i]else'',rows[S+opt[i]%(V-S)]['id']if ok[i]else''])
    return result
if __name__=='__main__':
    report=[]
    for private in [True,False]:
        net,snap,stats=roadgraph(private)
        for c in ([200,100,400]if private else[200]):
            m=calc(net,snap,c,c==200 and private)
            report.append(dict(private_included=private,**stats,**m))
            print(m['percent'],m['both'],m.get('arcs','-'),flush=True)
    output('digiroad',report)
