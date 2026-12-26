import pytest
from score import combine_score

@pytest.mark.parametrize("image,text,expected",[(.9,.8,86),(.2,.1,16),(None,.7,70),(1,1,100),(0,0,0)])
def test_weighting(image,text,expected):
    assert combine_score(image,text)==expected